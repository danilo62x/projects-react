import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ACTIVITY, CARDS, CURRENT_MEMBER_ID, MEMBERS, PROJECTS } from '@/data/mock'
import type { ActivityEntry, Card, ChecklistItem, Comment, ListId, Member, Project } from '@/data/types'

const PEOPLE = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2']
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`; }
const av = (seed: number) => unsplash(PEOPLE[imgHash('person-' + seed) % PEOPLE.length], 96, 96)

interface PmState {
  members: Member[]
  projects: Project[]
  cards: Card[]
  activity: ActivityEntry[]
  /** id of the member treated as "me" in My Tasks / new comments. */
  currentMemberId: number

  // ---- Projects ----
  addProject: (p: Omit<Project, 'id' | 'boardId' | 'createdAt'>) => Project
  updateProject: (id: number, patch: Partial<Project>) => void
  removeProject: (id: number) => void

  // ---- Cards ----
  addCard: (boardId: number, list: ListId, data: Partial<Card> & { title: string }) => Card
  updateCard: (id: number, patch: Partial<Card>) => void
  removeCard: (id: number) => void
  /**
   * Kanban move: relocate a card to `toList` at index `toIndex` (append when
   * undefined), re-sequencing `order` on both the source and target lists so
   * reordering within a column AND moving across columns both work.
   */
  moveCard: (cardId: number, toList: ListId, toIndex?: number) => void

  // ---- Checklist ----
  toggleChecklistItem: (cardId: number, itemId: number) => void
  addChecklistItem: (cardId: number, text: string) => void
  removeChecklistItem: (cardId: number, itemId: number) => void

  // ---- Comments ----
  addComment: (cardId: number, body: string) => void

  // ---- Members ----
  addMember: (m: Omit<Member, 'id' | 'avatar'>) => Member

  reset: () => void
}

let seq = 5000
const nextId = () => ++seq

/** Cards of a board+list sorted by current order. */
function listCards(cards: Card[], boardId: number, list: ListId): Card[] {
  return cards
    .filter((c) => c.boardId === boardId && c.list === list)
    .sort((a, b) => a.order - b.order)
}

export const usePmStore = create<PmState>()(
  persist(
    (set, get) => ({
      members: MEMBERS,
      projects: PROJECTS,
      cards: CARDS,
      activity: ACTIVITY,
      currentMemberId: CURRENT_MEMBER_ID,

      addProject(p) {
        const id = nextId()
        const project: Project = { ...p, id, boardId: id, createdAt: new Date().toISOString().slice(0, 10) }
        set({ projects: [project, ...get().projects] })
        return project
      },
      updateProject(id, patch) {
        set({ projects: get().projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },
      removeProject(id) {
        const project = get().projects.find((p) => p.id === id)
        set({
          projects: get().projects.filter((p) => p.id !== id),
          cards: project ? get().cards.filter((c) => c.boardId !== project.boardId) : get().cards,
        })
      },

      addCard(boardId, list, data) {
        const id = nextId()
        const order = listCards(get().cards, boardId, list).length
        const card: Card = {
          id,
          boardId,
          list,
          order,
          title: data.title,
          description: data.description ?? '',
          labelIds: data.labelIds ?? [],
          assigneeIds: data.assigneeIds ?? [],
          priority: data.priority ?? 'medium',
          dueDate: data.dueDate ?? null,
          checklist: data.checklist ?? [],
          comments: data.comments ?? [],
          attachments: data.attachments ?? [],
          createdAt: new Date().toISOString(),
        }
        const project = get().projects.find((p) => p.boardId === boardId)
        set({
          cards: [...get().cards, card],
          activity: [
            { id: nextId(), kind: 'created', memberId: get().currentMemberId, cardTitle: card.title, projectId: project?.id ?? 0, createdAt: new Date().toISOString() },
            ...get().activity,
          ],
        })
        return card
      },
      updateCard(id, patch) {
        set({ cards: get().cards.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },
      removeCard(id) {
        set({ cards: get().cards.filter((c) => c.id !== id) })
      },

      moveCard(cardId, toList, toIndex) {
        const cards = get().cards
        const card = cards.find((c) => c.id === cardId)
        if (!card) return
        const { boardId } = card
        const fromList = card.list

        // Cards currently in the target list (excluding the moving card),
        // ordered, so we can splice the moving card into `toIndex`.
        const target = listCards(cards, boardId, toList).filter((c) => c.id !== cardId)
        const index = toIndex == null || toIndex > target.length ? target.length : Math.max(0, toIndex)
        const newTarget = [...target.slice(0, index), card, ...target.slice(index)]

        // Recompute orders: target list always; source list only if different.
        const orderMap = new Map<number, { list: ListId; order: number }>()
        newTarget.forEach((c, i) => orderMap.set(c.id, { list: toList, order: i }))
        if (fromList !== toList) {
          listCards(cards, boardId, fromList)
            .filter((c) => c.id !== cardId)
            .forEach((c, i) => orderMap.set(c.id, { list: fromList, order: i }))
        }

        const moved = fromList !== toList
        const project = get().projects.find((p) => p.boardId === boardId)
        set({
          cards: cards.map((c) => {
            const o = orderMap.get(c.id)
            return o ? { ...c, list: o.list, order: o.order } : c
          }),
          activity: moved
            ? [
                {
                  id: nextId(),
                  kind: toList === 'done' ? 'completed' : 'moved',
                  memberId: get().currentMemberId,
                  cardTitle: card.title,
                  projectId: project?.id ?? 0,
                  createdAt: new Date().toISOString(),
                  meta: toList,
                },
                ...get().activity,
              ]
            : get().activity,
        })
      },

      toggleChecklistItem(cardId, itemId) {
        set({
          cards: get().cards.map((c) =>
            c.id === cardId
              ? { ...c, checklist: c.checklist.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) }
              : c
          ),
        })
      },
      addChecklistItem(cardId, text) {
        const item: ChecklistItem = { id: nextId(), text, done: false }
        set({
          cards: get().cards.map((c) => (c.id === cardId ? { ...c, checklist: [...c.checklist, item] } : c)),
        })
      },
      removeChecklistItem(cardId, itemId) {
        set({
          cards: get().cards.map((c) =>
            c.id === cardId ? { ...c, checklist: c.checklist.filter((i) => i.id !== itemId) } : c
          ),
        })
      },

      addComment(cardId, body) {
        const comment: Comment = {
          id: nextId(),
          authorId: get().currentMemberId,
          body,
          createdAt: new Date().toISOString(),
        }
        set({
          cards: get().cards.map((c) => (c.id === cardId ? { ...c, comments: [...c.comments, comment] } : c)),
        })
      },

      addMember(m) {
        const id = nextId()
        const member: Member = { ...m, id, avatar: av(id) }
        set({ members: [...get().members, member] })
        return member
      },

      reset() {
        set({ members: MEMBERS, projects: PROJECTS, cards: CARDS, activity: ACTIVITY, currentMemberId: CURRENT_MEMBER_ID })
      },
    }),
    { name: 'pm-data' }
  )
)
