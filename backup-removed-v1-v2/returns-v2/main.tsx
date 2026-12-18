import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/500.css'
import '@fontsource/plus-jakarta-sans/600.css'
import '@fontsource/plus-jakarta-sans/700.css'
import '@fontsource-variable/archivo/wdth.css'
import App from './App.tsx'
import SkipLink from '../_v2/SkipLink'
import returnTheme from './returnTheme.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={returnTheme}>
      <CssBaseline />
      <SkipLink />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
