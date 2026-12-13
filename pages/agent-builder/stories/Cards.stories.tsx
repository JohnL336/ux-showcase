import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AgentCard, EmptyState, NewAgentCard, TemplateCard } from '../AgentsList.tsx'
import { TEMPLATES, initialAgents } from '../data.ts'
import { inFrame, withTheme } from './withTheme.tsx'

const meta = {
  title: 'Agent Builder/Cards/AgentCard',
  component: AgentCard,
  decorators: [inFrame(300), withTheme],
  args: { record: initialAgents[0], onOpen: fn(), onDuplicate: fn(), onDelete: fn() },
} satisfies Meta<typeof AgentCard>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}

export const Draft: Story = { args: { record: initialAgents[1] } }

export const Untitled: Story = {
  args: {
    record: {
      ...initialAgents[1],
      agent: { ...initialAgents[1].agent, name: '', description: '', sources: [] },
      edited: 'Just created',
    },
  },
}

export const LongDescription: Story = {
  args: {
    record: {
      ...initialAgents[0],
      agent: {
        ...initialAgents[0].agent,
        name: 'Seasonal Menu and Catering Enquiries Assistant',
        description:
          'Answers questions about the seasonal menu, catering for events of up to 200 people, delivery areas, deposits, allergens and how to change an order after it has been placed.',
      },
    },
  },
}

export const Template: StoryObj<typeof TemplateCard> = {
  decorators: [inFrame(240)],
  render: () => <TemplateCard template={TEMPLATES[0]} onClick={fn()} />,
}

export const NewAgent: StoryObj<typeof NewAgentCard> = {
  render: () => <NewAgentCard onClick={fn()} />,
}

export const NoAgentsYet: StoryObj<typeof EmptyState> = {
  decorators: [inFrame(720)],
  render: () => <EmptyState onCreate={fn()} />,
}
