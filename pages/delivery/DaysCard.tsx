import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { Item, Plan } from './data';

const DAYS = [9, 10, 11, 12, 13, 14];

// What to write on each day of the chart.
function dayMarks(plan: Plan | null, items: Item[]) {
  const laptop = items.some((i) => i.id === 'laptop');
  const extras = items.some((i) => i.id !== 'laptop');
  const marks: Record<number, string> = {};
  if (!plan) {
    if (extras) marks[9] = 'Extras';
    if (laptop) marks[12] = 'Laptop';
  } else if (plan.kind === 'together' && items.length) {
    marks[14] = 'All';
  } else if (plan.kind === 'split') {
    if (extras) marks[9] = 'Pickup';
    if (laptop) marks[14] = 'Laptop';
  }
  return marks;
}

// A small chart: which days Sophie is away, and what arrives when.
function DaysCard({ plan, items }: { plan: Plan | null; items: Item[] }) {
  const marks = dayMarks(plan, items);
  return (
    <Card sx={{ p: 2.5, display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h2" sx={{ mb: 1.5 }}>Your delivery days</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip size="small" color="primary" label="Away 9–13 Dec" />
        <Box aria-hidden sx={{ flex: 1, borderTop: '1px dashed', borderColor: 'primary.main' }} />
      </Box>
      <Box component="ul" aria-label="Your days away and delivery dates" sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', listStyle: 'none', p: 0, m: 0, mt: 1.5, minHeight: 170 }}>
        {DAYS.map((day) => {
          const away = day <= 13;
          const mark = marks[day];
          // Green: she is home. Amber: waits at a pickup point. Red: she would miss it. (Red is only for problems.)
          const tone = !away ? 'success.main' : mark === 'Pickup' ? 'warning.main' : 'error.main';
          return (
            <Box component="li" key={day} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: tone }}>{mark}</Typography>
              <Box aria-hidden sx={{ width: mark ? 12 : 6, height: mark ? 12 : 6, borderRadius: '50%', bgcolor: mark ? tone : '#8d8d92' }} />
              <Box aria-hidden sx={{ width: '2px', height: mark ? 90 : 40, bgcolor: mark ? tone : '#8d8d92' }} />
              <Box sx={{ width: '100%', borderTop: 2, borderColor: '#b9b9bd', textAlign: 'center', pt: 0.5 }}>
                <Typography variant="caption" component="p" sx={{ fontWeight: 600 }}>{day}.12</Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{away ? 'Away' : 'Home'}</Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
      {plan?.kind === 'address' && (
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1 }}>No date is marked: the new address has no confirmed date yet.</Typography>
      )}
    </Card>
  );
}

export default DaysCard;
