import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import SkipLink from '../_v2/SkipLink';
import App from './App';
import theme from './coworkingTheme';

function Root() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SkipLink />
      <App />
    </ThemeProvider>
  );
}

export default Root;
