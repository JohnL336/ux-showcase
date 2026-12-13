import type { Meta, StoryObj } from '@storybook/react-vite'
import Stack from '@mui/material/Stack'
import { AVATAR_COLORS } from '../data.ts'
import { AgentAvatar, Section } from '../parts.tsx'
import { StatusChip } from '../AgentsList.tsx'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import { inFrame, withTheme } from './withTheme.tsx'

const meta = {
  title: 'Agent Builder/Primitives/AgentAvatar',
  component: AgentAvatar,
  decorators: [withTheme],
  args: { name: 'Bakery Helper', color: '#E0663A', size: 56 },
  argTypes: {
    color: { control: 'select', options: AVATAR_COLORS },
    size: { control: { type: 'range', min: 24, max: 96, step: 4 } },
  },
} satisfies Meta<typeof AgentAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { name: '' } }

export const AllColours: Story = {
  render: (args) => (
    <Stack direction="row" sx={{ gap: 1.5 }}>
      {AVATAR_COLORS.map((c) => (
        <AgentAvatar key={c} {...args} color={c} />
      ))}
    </Stack>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
      {[24, 32, 40, 56, 72].map((s) => (
        <AgentAvatar key={s} {...args} size={s} />
      ))}
    </Stack>
  ),
}

// Status chip and form section live here too: they're the smallest shared parts.
export const Status: Story = {
  render: () => (
    <Stack direction="row" sx={{ gap: 1 }}>
      <StatusChip live />
      <StatusChip live={false} />
    </Stack>
  ),
}

export const FormSection: Story = {
  decorators: [inFrame(560)],
  render: () => (
    <Section
      title="Instructions"
      hint="How it should behave and what it should avoid."
      action={
        <Button size="small" variant="outlined">
          Write it for me
        </Button>
      }
    >
      <TextField fullWidth multiline minRows={4} placeholder="What should it do?" />
    </Section>
  ),
}
