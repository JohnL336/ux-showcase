import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// One "label: value" line.
export function Line({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography variant="body1" sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography variant="body1" sx={{ textAlign: 'right', fontWeight: 500, color: muted ? 'text.secondary' : undefined }}>{value}</Typography>
    </Box>
  );
}
