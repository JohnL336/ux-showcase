import type { StorybookConfig } from '@storybook/react-vite'

// Component stories for the prototypes. Each prototype keeps its stories next to its code:
// pages/<id>/stories/*.stories.tsx
const config: StorybookConfig = {
  stories: ['../pages/**/*.stories.@(ts|tsx)'],
  framework: { name: '@storybook/react-vite', options: {} },
  // Accessibility panel: runs axe on every story and lists contrast, label and structure issues.
  addons: ['@storybook/addon-a11y'],
  // The site's Vite config builds every page as its own entry; Storybook builds its own.
  viteFinal: async (config) => {
    if (config.build?.rollupOptions) delete config.build.rollupOptions.input
    return config
  },
}

export default config
