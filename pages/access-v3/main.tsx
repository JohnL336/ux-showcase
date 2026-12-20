import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import '@fontsource/google-sans/400.css'
import '@fontsource/google-sans/500.css'
import '@fontsource/google-sans/700.css'
import App from './App.tsx'
import SkipLink from '../_v2/SkipLink'
import accessTheme from './accessTheme.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={accessTheme}>
      <CssBaseline />
      <SkipLink />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
