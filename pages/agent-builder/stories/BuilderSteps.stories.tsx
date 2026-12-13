import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Box from '@mui/material/Box'
import { blankAgent, initialAgent, initialAgents } from '../data.ts'
import type { Agent } from '../data.ts'
import PersonaTab from '../PersonaTab.tsx'
import KnowledgeTab from '../KnowledgeTab.tsx'
import ShareTab from '../ShareTab.tsx'
import Preview from '../Preview.tsx'
import { withTheme } from './withTheme.tsx'

// The three builder steps hold no state of their own, so each story keeps an agent in state
// and the controls stay fully clickable.
type Step = 'persona' | 'knowledge' | 'share'

function StepDemo({ step, start }: { step: Step; start: Agent }) {
  const [agent, setAgent] = useState(start)
  const update = (patch: Partial<Agent> | ((a: Agent) => Partial<Agent>)) =>
    setAgent((a) => ({ ...a, ...(typeof patch === 'function' ? patch(a) : patch) }))
  return (
    <Box sx={{ width: 680, maxWidth: '100%' }}>
      {step === 'persona' && <PersonaTab agent={agent} update={update} />}
      {step === 'knowledge' && <KnowledgeTab agent={agent} update={update} />}
      {step === 'share' && <ShareTab agent={agent} update={update} onPublish={() => update({ published: true })} />}
    </Box>
  )
}

const meta = {
  title: 'Agent Builder/Builder/Steps',
  component: StepDemo,
  decorators: [withTheme],
  parameters: { layout: 'padded' },
  args: { step: 'persona', start: initialAgent },
  argTypes: { step: { control: 'inline-radio', options: ['persona', 'knowledge', 'share'] }, start: { control: false } },
} satisfies Meta<typeof StepDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Persona: Story = {}
export const PersonaBlank: Story = { args: { start: blankAgent } }
export const Knowledge: Story = { args: { step: 'knowledge' } }
export const KnowledgeEmpty: Story = { args: { step: 'knowledge', start: { ...initialAgent, sources: [] } } }
export const Share: Story = { args: { step: 'share' } }
export const ShareEmbedLive: Story = { args: { step: 'share', start: initialAgents[0].agent } }

export const PreviewChat: StoryObj<typeof Preview> = {
  parameters: { layout: 'centered' },
  render: () => (
    <Box sx={{ width: 400, height: 640, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
      <Preview agent={initialAgent} onClose={fn()} />
    </Box>
  ),
}

export const PreviewChatPlayful: StoryObj<typeof Preview> = {
  parameters: { layout: 'centered' },
  render: () => (
    <Box sx={{ width: 400, height: 640, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
      <Preview agent={{ ...initialAgents[0].agent, tones: ['Playful'] }} />
    </Box>
  ),
}
