import type { Preview } from '@storybook/react-vite'

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: { matchers: { color: /(background|color)$/i } },
    // 'todo' lists issues in the Accessibility panel without failing stories.
    a11y: { test: 'todo' },
  },
}

export default preview
