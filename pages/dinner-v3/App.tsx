import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import type { BillDetails } from './billDetails';
import EntryScreen from './EntryScreen';
import ReviewScreen from './ReviewScreen';
import { calculateSplit, type TipPayer } from './split';

const BASE = import.meta.env.BASE_URL + 'pages/dinner-v3/';
const REVIEW = BASE + '?step=review';
const here = () => window.location.pathname + window.location.search;

function App() {
  const [path, setPath] = useState(here);
  // Invented practice data.
  const [details, setDetails] = useState<BillDetails>({ name: 'Dinner at Olive Corner', date: '2026-12-04', paidBy: 'Sam' });
  const [bill, setBill] = useState('80');
  const [tip, setTip] = useState('16');
  const [payer, setPayer] = useState<TipPayer>('Sam');
  const [saved, setSaved] = useState(false);

  const split = calculateSplit(bill, tip, payer);
  const complete = details.name.trim() !== '' && details.date !== '';
  // The review page opens only when there is something valid to review.
  const reviewing = path.includes('step=review') && split !== null && complete;
  useScreenName(reviewing ? 'Review before saving' : 'Split a dinner bill', 'Dinner');

  useEffect(() => {
    const follow = () => setPath(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [reviewing]);

  function go(next: string) {
    window.history.pushState(null, '', next);
    setPath(next);
  }

  // Any change to a value means the saved split is out of date.
  const edit = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setSaved(false);
  };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="main" data-grid-sm="3" sx={{ flex: 1, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 } }}>
        <Box component="header" sx={{ mb: 5 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            {reviewing ? 'Review before saving' : 'Split a dinner bill'}
          </Typography>
          <Typography>Group: Sam, Maya, Leo and Nina</Typography>
        </Box>

        {reviewing ? (
          <ReviewScreen split={split} details={details} payer={payer} saved={saved} onEdit={() => go(BASE)} onSave={() => setSaved(true)} />
        ) : (
          <EntryScreen
            details={details}
            bill={bill}
            tip={tip}
            payer={payer}
            onDetails={edit(setDetails)}
            onBill={edit(setBill)}
            onTip={edit(setTip)}
            onPayer={edit(setPayer)}
            onReview={() => go(REVIEW)}
          />
        )}
      </Box>

      {/* Prototype notes always sit at the very bottom. */}
      <Box component="footer" sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. Saving stores nothing.
        </Typography>
      </Box>
    </Box>
  );
}

export default App;
