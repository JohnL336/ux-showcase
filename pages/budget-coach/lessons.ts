// Short, original lessons. Each one: a few cards, one check question, and a "try it" action that
// sends the learner straight back into the app (learn by doing).

export type LessonAction = 'budget' | 'goals' | 'expense'

export type Lesson = {
  id: string
  title: string
  summary: string
  minutes: number
  emoji: string
  cards: { title: string; body: string }[]
  quiz: { question: string; options: string[]; answer: number; explain: string }
  tryIt: { label: string; action: LessonAction }
}

export const LESSONS: Lesson[] = [
  {
    id: 'why-budget',
    title: 'Why a budget helps',
    summary: 'A budget is a plan for money you already have, not a punishment.',
    minutes: 2,
    emoji: '🧭',
    cards: [
      {
        title: 'A plan, not a diet',
        body: 'A budget simply gives every dollar a job before the month starts. You still spend on things you enjoy: you just decide ahead of time how much.',
      },
      {
        title: 'Fewer surprises',
        body: 'When rent, bills and groceries are covered first, the money left over is genuinely free to spend. That removes most of the end-of-month guessing.',
      },
      {
        title: 'Start rough',
        body: 'Your first budget will be wrong, and that is fine. After a month of logging, you will know your real numbers and can adjust.',
      },
    ],
    quiz: {
      question: 'What is the main job of a budget?',
      options: ['Stop all fun spending', 'Give every dollar a job in advance', 'Track last year’s spending'],
      answer: 1,
      explain: 'A budget looks forward. It decides where money goes before it is spent.',
    },
    tryIt: { label: 'Look at my plan', action: 'budget' },
  },
  {
    id: 'split-rule',
    title: 'The 50/30/20 split',
    summary: 'An easy starting point for dividing take-home pay.',
    minutes: 3,
    emoji: '🥧',
    cards: [
      {
        title: 'Three buckets',
        body: 'Put about 50% of take-home pay toward needs, 30% toward wants and 20% toward savings. It is a starting point, not a law.',
      },
      {
        title: 'Adjust to your life',
        body: 'In an expensive city, needs might take 60%. That is okay: take the extra from wants first, and try to keep savings above 10%.',
      },
      {
        title: 'Take-home pay only',
        body: 'Use what actually arrives in your account after tax and deductions. Budgeting with your gross salary makes every bucket look bigger than it is.',
      },
    ],
    quiz: {
      question: 'Needs cost you 60% of income. Where should the extra 10% come from first?',
      options: ['Savings', 'Wants', 'Borrow it'],
      answer: 1,
      explain: 'Trim wants before savings. Savings protect you when something goes wrong.',
    },
    tryIt: { label: 'Adjust my split', action: 'budget' },
  },
  {
    id: 'needs-wants',
    title: 'Needs vs. wants',
    summary: 'One question sorts almost any purchase.',
    minutes: 2,
    emoji: '⚖️',
    cards: [
      {
        title: 'The one-question test',
        body: 'Ask: “Would I still pay for this if money got tight next month?” If yes, it is a need. If you could pause it, it is a want.',
      },
      {
        title: 'Split mixed costs',
        body: 'Groceries are a need, but the fancy extras can be a want. You do not have to be perfect: a rough split teaches you more than skipping the log.',
      },
    ],
    quiz: {
      question: 'Your phone plan is $25, but you pay $70 for the premium tier. How would you log it?',
      options: ['$70 need', '$25 need + $45 want', '$70 want'],
      answer: 1,
      explain: 'The basic plan is the need. The upgrade on top is a want.',
    },
    tryIt: { label: 'Log an expense', action: 'expense' },
  },
  {
    id: 'pay-yourself-first',
    title: 'Pay yourself first',
    summary: 'Save at the start of the month, not with what is left.',
    minutes: 2,
    emoji: '🥇',
    cards: [
      {
        title: 'Flip the order',
        body: 'Most people save whatever is left at the end of the month, which is often nothing. Move your savings amount on payday instead, then spend the rest.',
      },
      {
        title: 'Make it automatic',
        body: 'A scheduled transfer the day after payday turns saving into a habit you do not have to remember.',
      },
    ],
    quiz: {
      question: 'When is the best time to move money into savings?',
      options: ['Right after payday', 'At the end of the month', 'When there is a sale'],
      answer: 0,
      explain: 'Saving first means it actually happens. Spending adjusts to what is left.',
    },
    tryIt: { label: 'Add money to a goal', action: 'goals' },
  },
  {
    id: 'emergency-fund',
    title: 'Your emergency fund',
    summary: 'Why three months of needs comes before most other goals.',
    minutes: 3,
    emoji: '🛡️',
    cards: [
      {
        title: 'What it is for',
        body: 'Car repairs, a vet bill or a gap between jobs. An emergency fund covers the unexpected, so it does not land on a credit card.',
      },
      {
        title: 'How big',
        body: 'Aim for 3 months of needs. Start with a first milestone of $500: that alone handles many common surprises.',
      },
      {
        title: 'Keep it separate',
        body: 'Keep it apart from your everyday account so it is not spent by accident, and refill it after you use it.',
      },
    ],
    quiz: {
      question: 'Your needs are $2,000 a month. What is a good emergency fund target?',
      options: ['$600', '$2,000', '$6,000'],
      answer: 2,
      explain: '3 months × $2,000 of needs = $6,000. Start with $500 and build from there.',
    },
    tryIt: { label: 'See my goals', action: 'goals' },
  },
]
