import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Box from '@mui/material/Box'
import App from '../App.tsx'
import ListPage, { ItemCard } from '../ListPage.tsx'
import DetailPage from '../DetailPage.tsx'
import Onboarding from '../Onboarding.tsx'
import { blankItem, initialItems } from '../data.ts'
import { inFrame, withTheme } from './withTheme.tsx'

// Whole screens, full size. Add a story for every screen and every state you design
// (empty, filled, error, needs attention). The Accessibility panel checks each one.
const meta = {
  title: '__PRODUCT__/Screens',
  decorators: [withTheme],
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const Frame = ({ children }: { children: ReactNode }) => <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>{children}</Box>

export const FullPrototype: Story = { render: () => <App /> }

export const List: Story = {
  render: () => (
    <Frame>
      <ListPage items={initialItems} showMenuButton={false} onOpenNav={fn()} onOpen={fn()} onCreate={fn()} />
    </Frame>
  ),
}

export const ListEmpty: Story = {
  name: 'List, empty',
  render: () => (
    <Frame>
      <ListPage items={[]} showMenuButton={false} onOpenNav={fn()} onOpen={fn()} onCreate={fn()} />
    </Frame>
  ),
}

export const Editor: Story = {
  render: () => (
    <Frame>
      <DetailPage initial={initialItems[0].item} onSave={fn()} onBack={fn()} onOpenNav={fn()} notify={fn()} />
    </Frame>
  ),
}

export const EditorNew: Story = {
  name: 'Editor, new',
  render: () => (
    <Frame>
      <DetailPage initial={blankItem} onSave={fn()} onBack={fn()} onOpenNav={fn()} notify={fn()} />
    </Frame>
  ),
}

export const FirstRun: Story = { name: 'Onboarding', render: () => <Onboarding onFinish={fn()} onSkip={fn()} /> }

export const Card: Story = {
  decorators: [inFrame(360)],
  parameters: { layout: 'centered' },
  render: () => <ItemCard record={initialItems[0]} onOpen={fn()} />,
}
