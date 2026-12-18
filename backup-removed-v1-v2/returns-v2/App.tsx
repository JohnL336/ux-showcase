import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import DropOffPage from './DropOffPage';
import OrderPage from './OrderPage';
import SetupPage from './SetupPage';

// The web address of each page.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const BASE = import.meta.env.BASE_URL;
const ORDER = BASE + 'pages/returns-v2/';
const SETUP = ORDER + '?step=return';
const CONFIRMATION = ORDER + '?step=confirmation';

// Each page shows only the notes that matter on it.
const INVENTED_NOTE = 'All items, prices and the order are invented.';
const JACKET_NOTE = 'Only the jacket can be returned in this prototype.';
const CONFIRMATION_NOTES = ['The email is simulated: nothing is really sent.', 'The QR code is a sample and cannot be scanned.'];

function App() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  // The reason of the return that was created, or null if none was. It is forgotten when the page is reloaded.
  const [createdReason, setCreatedReason] = useState<string | null>(null);

  // The confirmation is only shown after a return was created. Anything else unknown shows the order.
  let page = ORDER;
  if (path === SETUP) page = SETUP;
  if (path === CONFIRMATION && createdReason !== null) page = CONFIRMATION;
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(page === SETUP ? 'Set up your return' : page === CONFIRMATION ? 'Return created' : 'Your order', 'Everyday Store');

  const notes = [INVENTED_NOTE, ...(page === SETUP ? [JACKET_NOTE] : []), ...(page === CONFIRMATION ? CONFIRMATION_NOTES : [])];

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

  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, py: 2 }}>
          <Typography variant="h6" component="p">
            Everyday Store
          </Typography>
          <Typography>Signed in as Taylor</Typography>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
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
        {page === CONFIRMATION && createdReason !== null && <DropOffPage reason={createdReason} onBack={() => go(ORDER)} />}
      </Box>

      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2">
          Prototype notes
        </Typography>
        <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
          {notes.map((n) => (
            <Typography key={n} component="li" variant="caption">
              {n}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default App;
