import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import type { Item, Shipment } from './data';

const wheel = { position: 'absolute', bottom: 0, width: 30, height: 30, borderRadius: '50%', bgcolor: '#222226', border: '7px solid #55555c' };

// A lorry drawn with boxes. The blue stripes show how many items arrive when Sophie is home.
function TruckCard({ list, items }: { list: Shipment[]; items: Item[] }) {
  const count = (state: Shipment['state']) => list.filter((s) => s.state === state).reduce((n, s) => n + s.items.length, 0);
  const ready = count('ok');
  const percent = items.length ? Math.round((ready / items.length) * 100) : 0;
  const rows = [
    ['Arrive when you are home', ready],
    ['Still to confirm', count('check')],
    ['You would miss', count('bad')],
  ] as const;

  return (
    <Card sx={{ p: 2.5 }}>
      <Typography variant="h2">Can you receive it?</Typography>

      <Box aria-hidden sx={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 0.5, pb: 1.75, my: 2.5 }}>
        <Box sx={{ position: 'relative', width: 52, height: 62, bgcolor: '#d9dbdd', borderRadius: '18px 4px 4px 4px' }}>
          <Box sx={{ position: 'absolute', left: 9, top: 9, width: 28, height: 20, bgcolor: '#4a5560', borderRadius: '8px 3px 3px 3px' }} />
        </Box>
        <Box sx={{ position: 'relative', flex: 1, height: 82, bgcolor: '#e4e5e6', borderRadius: '5px', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
          <Box sx={{ position: 'absolute', inset: 0, width: `${percent}%`, background: 'repeating-linear-gradient(135deg, #4169e1 0 12px, #6c8ae8 12px 24px)' }} />
          <Typography component="p" sx={{ position: 'relative', fontSize: 26, fontWeight: 700, px: 1, borderRadius: 1, bgcolor: '#ffffff', color: 'primary.main' }}>{percent}%</Typography>
        </Box>
        <Box sx={{ ...wheel, left: 12 }} />
        <Box sx={{ ...wheel, right: 12 }} />
        <Box sx={{ ...wheel, right: 46 }} />
      </Box>

      {rows.map(([label, value]) => (
        <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 0.25 }}>
          <Typography variant="body2">{label}</Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{value} of {items.length}</Typography>
        </Box>
      ))}
    </Card>
  );
}

export default TruckCard;
