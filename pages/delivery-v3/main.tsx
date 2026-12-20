import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import App from './App.tsx'
import SkipLink from '../_v2/SkipLink'
import deliveryTheme from './deliveryTheme.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={deliveryTheme}>
      <CssBaseline />
      <SkipLink />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
