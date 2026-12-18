import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import type { BillDetails } from './billDetails';
import { money, paybacksOf, people, type Split } from './split';

// One line per person: name, how the amount is made up, and what they owe. A list, not a table, so it fits a narrow column.
export function OwesList({ split, paidBy }: { split: Split | null; paidBy: string }) {
  return (
    <Box component="ul" aria-label="What everyone owes" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {people.map((name, index) => {
        const row = split?.rows[index];
        return (
          <Box key={name} component="li" sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: 1, borderColor: (t) => alpha(t.palette.primary.main, 0.5) }}>
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="subtitle1" component="span">
                  {name}
                </Typography>
                {name === paidBy && <Chip size="small" variant="outlined" label="Paid the restaurant" />}
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {row ? `Bill ${money(row.bill)} + tip ${money(row.tip)}` : 'Waiting for a valid bill and tip'}
              </Typography>
            </Box>
            <Typography variant="h6" component="span">
              {money(row?.owes)}
            </Typography>
          </Box>
        );
      })}
      <Box component="li" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', pt: 2 }}>
        <Typography variant="subtitle1" component="span">
          Total
        </Typography>
        <Typography variant="h5" component="span">
          {money(split?.total)}
        </Typography>
      </Box>
    </Box>
  );
}

// Who pays whom, as plain sentences with the amount on the right.
export function PaybackList({ split, details }: { split: Split | null; details: BillDetails }) {
  const rows = paybacksOf(split, details.paidBy);
  if (rows.length === 0) return null;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Divider sx={{ borderColor: (t) => alpha(t.palette.primary.main, 0.5) }} />
      <Typography variant="h6" component="h3" sx={{ pt: 1 }}>
        To pay back
      </Typography>
      <Box component="ul" aria-label="Who pays whom" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {rows.map((row) => (
          <Box key={row.name} component="li" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1 }}>
            <Typography>
              <b>{row.name}</b> pays {details.paidBy}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>{money(row.owes)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
