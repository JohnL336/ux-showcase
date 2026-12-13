import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Box from '@mui/material/Box'
import Onboarding, { BuildingStep, ReadyStep, buildAgent, initialAnswers } from '../Onboarding.tsx'
import type { Answers } from '../Onboarding.tsx'
import { withTheme, inFrame } from './withTheme.tsx'

const bakery: Answers = {
  ...initialAnswers,
  business: 'Northside Bakery',
  website: 'northsidebakery.com',
  color: '#E0663A',
  tones: ['Friendly', 'Playful'],
}

// The whole first-run flow. Every step is clickable; "startStep" opens it part-way.
const meta = {
  title: 'Agent Builder/Onboarding',
  component: Onboarding,
  decorators: [
    (Story) => (
      <Box sx={{ height: '100vh' }}>
        <Story />
      </Box>
    ),
    withTheme,
  ],
  parameters: { layout: 'fullscreen' },
  args: { onFinish: fn(), onSkip: fn(), startStep: 0, startAnswers: initialAnswers },
  argTypes: { startStep: { control: { type: 'inline-radio' }, options: [0, 1, 2, 4] }, startAnswers: { control: false } },
} satisfies Meta<typeof Onboarding>

export default meta
type Story = StoryObj<typeof meta>

export const Step1UseCase: Story = { name: '1 · Use case' }
export const Step2Sources: Story = { name: '2 · Sources', args: { startStep: 1, startAnswers: { ...bakery, website: '' } } }
export const Step2WithWebsite: Story = { name: '2 · Sources filled in', args: { startStep: 1, startAnswers: { ...bakery, file: true } } }
export const Step3Personalise: Story = { name: '3 · Make it yours', args: { startStep: 2, startAnswers: bakery } }
export const Ready: Story = { name: '5 · Ready', args: { startStep: 4, startAnswers: bakery } }

export const Building: StoryObj<typeof BuildingStep> = {
  name: '4 · Building',
  parameters: { layout: 'centered' },
  decorators: [inFrame(520)],
  // Plays once. Reload the story to watch it again.
  render: () => <BuildingStep answers={bakery} onDone={fn()} />,
}

export const ReadyPanelOnly: StoryObj<typeof ReadyStep> = {
  name: 'Ready panel (no preview)',
  parameters: { layout: 'centered' },
  decorators: [inFrame(560)],
  render: () => <ReadyStep agent={buildAgent(bakery)} onFinish={fn()} />,
}
