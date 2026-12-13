// Mock data and the fake "AI" used by the prototype. Nothing here calls a real model.

export type Tone = 'Friendly' | 'Professional' | 'Concise' | 'Detailed' | 'Playful' | 'Empathetic'
export const TONES: Tone[] = ['Friendly', 'Professional', 'Concise', 'Detailed', 'Playful', 'Empathetic']

export type SourceStatus = 'reading' | 'ready'
export type Source = { id: string; kind: 'file' | 'website' | 'answer'; name: string; detail: string; status: SourceStatus }

export type Visibility = 'private' | 'link' | 'embed'

export type Agent = {
  name: string
  color: string
  description: string
  instructions: string
  tones: Tone[]
  starters: string[]
  model: 'balanced' | 'fast' | 'smart'
  onlyKnowledge: boolean
  webSearch: boolean
  sources: Source[]
  visibility: Visibility
  published: boolean
}

export const AVATAR_COLORS = ['#5B4BDB', '#0F9F8F', '#E0663A', '#D1438A', '#2F7DE1', '#17151F']
export const COLOR_NAMES: Record<string, string> = {
  '#5B4BDB': 'Violet',
  '#0F9F8F': 'Teal',
  '#E0663A': 'Orange',
  '#D1438A': 'Pink',
  '#2F7DE1': 'Blue',
  '#17151F': 'Black',
}

export const initialAgent: Agent = {
  name: 'Bakery Helper',
  color: '#E0663A',
  description: 'Answers customer questions about opening hours, cake orders and allergens.',
  instructions: '',
  tones: ['Friendly'],
  starters: ['Can I order a birthday cake?', 'Do you have gluten-free bread?'],
  model: 'balanced',
  onlyKnowledge: true,
  webSearch: false,
  sources: [
    { id: 's1', kind: 'file', name: 'Menu and prices 2026.pdf', detail: '4 pages', status: 'ready' },
  ],
  visibility: 'private',
  published: false,
}

// Files the fake uploader adds, one per click.
export const SAMPLE_FILES = [
  { name: 'Allergen guide.pdf', detail: '2 pages' },
  { name: 'Cake order FAQ.docx', detail: '1 page' },
  { name: 'Opening hours.txt', detail: '12 lines' },
]

// "Write it for me": turns the one-line description into full instructions.
export function draftInstructions(agent: Agent): string {
  const job = agent.description.trim() || 'Help customers with their questions.'
  const tone = agent.tones.length ? agent.tones.join(', ').toLowerCase() : 'friendly'
  return [
    `You are ${agent.name || 'a helpful assistant'}. ${job}`,
    '',
    'How to help:',
    '- Greet people briefly and get straight to their question.',
    '- Answer using the uploaded documents. If the answer is not there, say so and suggest calling the shop.',
    '- Keep answers short: two or three sentences, then offer to help with something else.',
    '',
    'Never:',
    '- Make up prices, dates or allergen information.',
    '- Promise an order is confirmed. Point people to the order form instead.',
    '',
    `Tone: ${tone}.`,
  ].join('\n')
}

// A canned reply that reacts to the settings, so changes show up in the preview.
export function mockReply(agent: Agent, question: string): string {
  const q = question.toLowerCase()
  const ready = agent.sources.filter((s) => s.status === 'ready')
  const source = ready[0]?.name
  const playful = agent.tones.includes('Playful')
  const concise = agent.tones.includes('Concise')
  const detailed = agent.tones.includes('Detailed')
  const empathetic = agent.tones.includes('Empathetic')
  const professional = agent.tones.includes('Professional')

  const opener = playful ? 'Ooh, great question! ' : empathetic ? 'Happy to help with that. ' : professional ? '' : 'Sure! '

  let answer: string
  if (q.includes('where is my order') || q.includes('return')) {
    answer = q.includes('return')
      ? 'You can return items within 14 days. Reply with your order number and I will send you the return steps.'
      : 'You can follow your order with the tracking link in your confirmation email. If it has not arrived in 3 days, send us your order number.'
  } else if (q.includes('cake') || q.includes('order')) {
    answer = 'Yes, we take birthday cake orders with 48 hours notice. Small cakes start at €28 and large ones at €45.'
  } else if (q.includes('gluten') || q.includes('allerg')) {
    answer = ready.some((s) => s.name.startsWith('Allergen'))
      ? 'We bake a gluten-free sourdough on Fridays and Saturdays. It is made in a shared kitchen, so traces may be present.'
      : 'I do not have allergen details yet. Please ask our staff before buying if you have an allergy.'
  } else if (q.includes('open') || q.includes('hour')) {
    answer = ready.some((s) => s.name.startsWith('Opening'))
      ? 'We are open Tuesday to Sunday, 7:00 to 18:00, and closed on Mondays.'
      : 'I do not have the opening hours yet. You can add them on the Knowledge tab.'
  } else if (agent.onlyKnowledge && !agent.webSearch) {
    answer = "I couldn't find that in my documents, so I'd rather not guess. Could you ask in the shop or call us?"
  } else {
    answer = 'Here is what I found. Our team can confirm the details if you need them.'
  }

  const extra = detailed && !concise ? ' Let me know if you want the full list of options and prices.' : ''
  const cite = source && !answer.startsWith("I couldn't") ? `\n\nSource: ${source}` : ''
  const emoji = playful ? ' ✨' : ''
  return `${concise ? '' : opener}${answer}${extra}${emoji}${cite}`
}

// ---- Agents list ----

export type AgentRecord = {
  id: string
  agent: Agent
  chatsThisWeek: number
  edited: string
}

export const blankAgent: Agent = {
  name: '',
  color: AVATAR_COLORS[0],
  description: '',
  instructions: '',
  tones: ['Friendly'],
  starters: [],
  model: 'balanced',
  onlyKnowledge: true,
  webSearch: false,
  sources: [],
  visibility: 'private',
  published: false,
}

export const initialAgents: AgentRecord[] = [
  {
    id: 'a1',
    agent: {
      ...initialAgent,
      name: 'Cake Order Assistant',
      color: '#D1438A',
      description: 'Takes questions about custom cakes, sizes, flavours and pickup times.',
      instructions: 'You help customers plan a custom cake order. Ask for the date, size and flavour.',
      starters: ['What sizes do you have?', 'How early should I order?'],
      sources: [
        { id: 'c1', kind: 'file', name: 'Cake order FAQ.docx', detail: '1 page', status: 'ready' },
        { id: 'c2', kind: 'website', name: 'northsidebakery.com', detail: '12 pages', status: 'ready' },
      ],
      visibility: 'embed',
      published: true,
    },
    chatsThisWeek: 128,
    edited: 'Edited 2 days ago',
  },
  { id: 'a2', agent: initialAgent, chatsThisWeek: 0, edited: 'Edited 1 hour ago' },
  {
    id: 'a3',
    agent: {
      ...initialAgent,
      name: 'Staff Handbook',
      color: '#2F7DE1',
      description: 'Answers staff questions about shifts, holidays and food safety rules.',
      instructions: 'You help bakery staff find answers in the handbook. Be brief.',
      tones: ['Concise'],
      starters: ['How do I swap a shift?'],
      sources: [{ id: 'h1', kind: 'file', name: 'Staff handbook 2026.pdf', detail: '18 pages', status: 'ready' }],
      visibility: 'link',
      published: true,
    },
    chatsThisWeek: 34,
    edited: 'Edited last week',
  },
]

export type Template = { id: string; title: string; hint: string; color: string; agent: Partial<Agent> }

export const TEMPLATES: Template[] = [
  {
    id: 't1',
    title: 'Customer support',
    hint: 'Answers common questions from your FAQ and policies.',
    color: '#5B4BDB',
    agent: {
      name: 'Support Assistant',
      description: 'Answers customer questions about orders, returns and delivery times.',
      tones: ['Friendly', 'Concise'],
      starters: ['Where is my order?', 'How do I return something?'],
    },
  },
  {
    id: 't2',
    title: 'Booking helper',
    hint: 'Explains opening hours, prices and how to book.',
    color: '#0F9F8F',
    agent: {
      name: 'Booking Helper',
      description: 'Helps people choose a time and explains how booking works.',
      tones: ['Friendly'],
      starters: ['When are you open?', 'Can I book for 6 people?'],
    },
  },
  {
    id: 't3',
    title: 'Product finder',
    hint: 'Suggests the right product from your catalogue.',
    color: '#E0663A',
    agent: {
      name: 'Product Finder',
      description: 'Asks a few questions and recommends products from the catalogue.',
      tones: ['Playful'],
      starters: ['I need a gift under €30', 'What is your best seller?'],
    },
  },
  {
    id: 't4',
    title: 'Team handbook',
    hint: 'Gives staff quick answers from internal documents.',
    color: '#2F7DE1',
    agent: {
      name: 'Team Handbook',
      description: 'Answers staff questions about policies, shifts and tools.',
      tones: ['Professional', 'Concise'],
      starters: ['How do I request time off?'],
    },
  },
]

// ---- Conversations ----

export type ChatMessage = { from: 'customer' | 'agent'; text: string; time: string; unanswered?: boolean; source?: string }

export type Conversation = {
  id: string
  agentId: string
  customer: string
  channel: 'Website' | 'Chat link'
  day: 'Today' | 'Yesterday' | 'Earlier this week'
  time: string
  rating?: 'up' | 'down'
  // Set once the owner teaches the answer to a question the agent missed.
  taught?: string
  messages: ChatMessage[]
}

export const needsAttention = (c: Conversation) =>
  !c.taught && (c.rating === 'down' || c.messages.some((m) => m.unanswered))

export const initialConversations: Conversation[] = [
  {
    id: 'c1',
    agentId: 'a1',
    customer: 'Visitor from Leeds',
    channel: 'Website',
    day: 'Today',
    time: '10:42',
    messages: [
      { from: 'customer', text: 'Do you deliver cakes to Headingley?', time: '10:42' },
      {
        from: 'agent',
        text: "I couldn't find delivery areas in my documents, so I'd rather not guess. Could you call the shop on 0113 496 0000?",
        time: '10:42',
        unanswered: true,
      },
      { from: 'customer', text: 'ok', time: '10:43' },
    ],
  },
  {
    id: 'c2',
    agentId: 'a1',
    customer: 'Priya S.',
    channel: 'Website',
    day: 'Today',
    time: '09:15',
    rating: 'up',
    messages: [
      { from: 'customer', text: 'How early should I order a birthday cake?', time: '09:15' },
      { from: 'agent', text: 'We need 48 hours notice for birthday cakes. Small cakes start at €28 and large ones at €45.', time: '09:15', source: 'Cake order FAQ.docx' },
      { from: 'customer', text: 'Can it say "Happy 30th Sam"?', time: '09:16' },
      { from: 'agent', text: 'Yes! Writing on the cake is free. Add it in the notes when you order.', time: '09:16', source: 'Cake order FAQ.docx' },
      { from: 'customer', text: 'Perfect, thanks!', time: '09:17' },
    ],
  },
  {
    id: 'c3',
    agentId: 'a3',
    customer: 'Tom (staff)',
    channel: 'Chat link',
    day: 'Today',
    time: '07:58',
    rating: 'up',
    messages: [
      { from: 'customer', text: 'How do I swap a shift?', time: '07:58' },
      { from: 'agent', text: 'Agree the swap with your colleague, then tell your manager at least 24 hours before the shift.', time: '07:58', source: 'Staff handbook 2026.pdf' },
    ],
  },
  {
    id: 'c4',
    agentId: 'a1',
    customer: 'Visitor from York',
    channel: 'Website',
    day: 'Yesterday',
    time: '16:20',
    rating: 'down',
    messages: [
      { from: 'customer', text: 'Is the carrot cake nut free?', time: '16:20' },
      { from: 'agent', text: 'Our carrot cake is made with love and fresh carrots!', time: '16:20' },
      { from: 'customer', text: "That's not what I asked", time: '16:21' },
    ],
  },
  {
    id: 'c5',
    agentId: 'a1',
    customer: 'Mark D.',
    channel: 'Website',
    day: 'Yesterday',
    time: '11:03',
    messages: [
      { from: 'customer', text: 'What sizes do you have?', time: '11:03' },
      { from: 'agent', text: 'We have small (serves 8), medium (serves 14) and large (serves 20).', time: '11:03', source: 'Cake order FAQ.docx' },
    ],
  },
  {
    id: 'c6',
    agentId: 'a3',
    customer: 'Ana (staff)',
    channel: 'Chat link',
    day: 'Earlier this week',
    time: 'Mon',
    messages: [
      { from: 'customer', text: 'Where is the first aid kit?', time: '14:30' },
      { from: 'agent', text: "That isn't in the handbook yet. Please ask your manager.", time: '14:30', unanswered: true },
    ],
  },
  {
    id: 'c7',
    agentId: 'a1',
    customer: 'Visitor from Leeds',
    channel: 'Website',
    day: 'Earlier this week',
    time: 'Mon',
    rating: 'up',
    messages: [
      { from: 'customer', text: 'Are you open on Sunday?', time: '09:01' },
      { from: 'agent', text: 'Yes, we are open Tuesday to Sunday, 7:00 to 18:00.', time: '09:01', source: 'northsidebakery.com' },
    ],
  },
]
