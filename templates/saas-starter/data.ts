// All mock data and mock "AI" for __PRODUCT__ lives here. Screens never hard-code content.
// Rename "Item" to the product's main object (Agent, Invoice, Campaign…) once you know it.
// Rules: invented people and companies only, realistic copy, and enough rows to show every state
// (empty, one, many, draft, live, needs attention).

export const COLORS = ['#3D5AFE', '#0F9F8F', '#E0663A', '#D1438A', '#2F7DE1', '#17151F']
// Read out instead of hex codes (colour pickers, avatars).
export const COLOR_NAMES: Record<string, string> = {
  '#3D5AFE': 'Blue',
  '#0F9F8F': 'Teal',
  '#E0663A': 'Orange',
  '#D1438A': 'Pink',
  '#2F7DE1': 'Sky',
  '#17151F': 'Black',
}

export type Status = 'draft' | 'live'

export type Item = {
  name: string
  description: string
  color: string
  status: Status
}

export type ItemRecord = { id: string; item: Item; edited: string; activity: number }

export const blankItem: Item = { name: '', description: '', color: COLORS[0], status: 'draft' }

export const initialItems: ItemRecord[] = [
  { id: 'i1', item: { name: 'First sample __ITEM__', description: 'Replace with a realistic description from the brief.', color: COLORS[0], status: 'live' }, edited: '2 days ago', activity: 128 },
  { id: 'i2', item: { name: 'Second sample __ITEM__', description: 'A draft, so the list shows both states.', color: COLORS[1], status: 'draft' }, edited: '1 hour ago', activity: 0 },
  { id: 'i3', item: { name: 'Third sample __ITEM__', description: 'A third row so the grid wraps on desktop.', color: COLORS[2], status: 'live' }, edited: 'Last week', activity: 34 },
]

// Starting points shown under the list and in onboarding.
export type Template = { id: string; title: string; summary: string; item: Partial<Item> }
export const TEMPLATES: Template[] = [
  { id: 't1', title: 'Template one', summary: 'One line on who it is for.', item: { name: 'Template one', color: COLORS[0] } },
  { id: 't2', title: 'Template two', summary: 'One line on who it is for.', item: { name: 'Template two', color: COLORS[1] } },
  { id: 't3', title: 'Template three', summary: 'One line on who it is for.', item: { name: 'Template three', color: COLORS[3] } },
]

// Mock AI: deterministic, instant-ish, and built from the item so changes visibly matter.
export function mockSuggest(item: Item): string {
  const name = item.name.trim() || 'this __ITEM__'
  return `A first draft for ${name}. Replace mockSuggest in data.ts with copy that fits the product.`
}
