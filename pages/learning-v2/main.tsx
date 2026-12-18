import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import App from './App.tsx'
import SkipLink from '../_v2/SkipLink'
import learningTheme from './learningTheme.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={learningTheme}>
      <CssBaseline />
      <SkipLink />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
