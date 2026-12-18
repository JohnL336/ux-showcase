import { useEffect, useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import DropOffPage from './DropOffPage';
import OrderPage from './OrderPage';
import SetupPage from './SetupPage';

// The web address of each page.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const BASE = import.meta.env.BASE_URL;
const ORDER = BASE + 'pages/returns/';
const SETUP = ORDER + '?step=return';
const CONFIRMATION = ORDER + '?step=confirmation';

function App() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  // The reason of the return that was created, or null if none was. It is forgotten when the page is reloaded.
  const [createdReason, setCreatedReason] = useState<string | null>(null);

  // The confirmation is only shown after a return was created. Anything else unknown shows the order.
  let page = ORDER;
  if (path === SETUP) page = SETUP;
  if (path === CONFIRMATION && createdReason !== null) page = CONFIRMATION;

  // Keep the address bar matching the page on screen.
  useEffect(() => {
    if (window.location.pathname + window.location.search !== page) {
      window.history.replaceState(null, '', page);
    }
  }, [page, path]);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  function go(next: string) {
    window.history.pushState(null, '', next);
    setPath(next);
  }

  return (
    <>
      <AppBar>
        <Toolbar>
          <Typography variant="h6" component="p">
            Everyday Store
          </Typography>
          <Typography>
            Signed in as <strong>Taylor</strong>
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="main"
        sx={{ maxWidth: 1164, mx: 'auto', p: { xs: 2, sm: 4 }, display: 'flex', flexDirection: 'column', gap: '20px' }}
      >
        {page === ORDER && <OrderPage onReturn={() => go(SETUP)} />}
        {page === SETUP && (
          <SetupPage
            onBack={() => go(ORDER)}
            onCreate={(reason) => {
              setCreatedReason(reason);
              go(CONFIRMATION);
            }}
          />
        )}
        {page === CONFIRMATION && createdReason !== null && (
          <DropOffPage reason={createdReason} onBack={() => go(ORDER)} />
        )}
      </Box>
    </>
  );
}

export default App;
