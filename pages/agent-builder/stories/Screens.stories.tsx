import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Box from '@mui/material/Box'
import App from '../App.tsx'
import AgentsList from '../AgentsList.tsx'
import Builder from '../Builder.tsx'
import Sidebar from '../Sidebar.tsx'
import ConversationsPage from '../Conversations.tsx'
import { blankAgent, initialAgent, initialAgents, initialConversations } from '../data.ts'
import { withTheme } from './withTheme.tsx'

// Whole screens, shown full size. "Full prototype" is the same app as pages/agent-builder/.
const meta = {
  title: 'Agent Builder/Screens',
  decorators: [withTheme],
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const Frame = ({ children }: { children: ReactNode }) => (
  <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>{children}</Box>
)

const SETUP_HALFWAY = [
  { label: 'Create your first agent', done: true },
  { label: 'Add something it can read', done: true },
  { label: 'Ask it a question in the preview', done: false },
  { label: 'Publish it', done: false },
]

export const FullPrototype: Story = { render: () => <App /> }

export const AgentsListScreen: Story = {
  name: 'Agents list',
  render: () => (
    <Frame>
      <AgentsList agents={initialAgents} showMenuButton={false} onOpenNav={fn()} onOpen={fn()} onCreate={fn()} onDuplicate={fn()} onDelete={fn()} />
    </Frame>
  ),
}

export const AgentsListEmpty: Story = {
  name: 'Agents list – empty',
  render: () => (
    <Frame>
      <AgentsList agents={[]} showMenuButton={false} onOpenNav={fn()} onOpen={fn()} onCreate={fn()} onDuplicate={fn()} onDelete={fn()} />
    </Frame>
  ),
}

export const BuilderScreen: Story = {
  name: 'Builder',
  render: () => (
    <Frame>
      <Builder initial={initialAgent} onSave={fn()} onBack={fn()} onOpenNav={fn()} notify={fn()} />
    </Frame>
  ),
}

export const BuilderNewAgent: Story = {
  name: 'Builder – new agent',
  render: () => (
    <Frame>
      <Builder initial={blankAgent} onSave={fn()} onBack={fn()} onOpenNav={fn()} notify={fn()} />
    </Frame>
  ),
}

export const ConversationsScreen: Story = {
  name: 'Conversations',
  render: () => (
    <Frame>
      <ConversationsPage
        conversations={initialConversations}
        agents={initialAgents}
        showMenuButton={false}
        onOpenNav={fn()}
        onRate={fn()}
        onTeach={fn()}
        onOpenAgent={fn()}
      />
    </Frame>
  ),
}

export const SidebarNav: Story = {
  name: 'Sidebar',
  parameters: { layout: 'centered' },
  render: () => (
    <Box sx={{ width: 232, height: 640, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
      <Sidebar steps={SETUP_HALFWAY} current="agents" attention={3} onNavigate={fn()} onNewAgent={fn()} onGettingStarted={fn()} />
    </Box>
  ),
}
