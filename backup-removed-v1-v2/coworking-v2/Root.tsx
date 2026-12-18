import { useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, type PaletteMode } from '@mui/material/styles';
import SkipLink from '../_v2/SkipLink';
import App from './App';
import { themes } from './coworkingTheme';

// Holds the light or dark choice for the whole page. It is forgotten when the page is reloaded.
function Root() {
  const [mode, setMode] = useState<PaletteMode>('light');

  return (
    <ThemeProvider theme={themes[mode]}>
      <CssBaseline enableColorScheme />
      <SkipLink />
      <App mode={mode} onMode={setMode} />
    </ThemeProvider>
  );
}

export default Root;
