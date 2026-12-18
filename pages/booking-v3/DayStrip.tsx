import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

// The evening as two bars on one time line, so the overlap can be seen at a glance.
// Times are minutes after midnight: 1080 is 18:00.
const START = 17 * 60 + 30;
const END = 20 * 60;
const at = (m: number) => `${((m - START) / (END - START)) * 100}%`;
const wide = (a: number, b: number) => `${((b - a) / (END - START)) * 100}%`;

const TRACK = 32; // height of one track (px)
const GAP = 12; // space between the two tracks (px)

function DayStrip() {
  const rows = [
    { name: 'Pilates', times: [1080, 1130] as [number, number], dim: true }, // full: not bookable, so lighter
    { name: 'Yoga', times: [1110, 1170] as [number, number], dim: false },
  ];
  const hours = [1080, 1140];
  const label = (m: number) => `${Math.floor(m / 60) % 12 || 12} p.m.`;

  return (
    <Box
      role="img"
      aria-label="Pilates runs 6:00 to 6:50 p.m. and Yoga runs 6:30 to 7:30 p.m. They overlap from 6:30 to 6:50 p.m."
      sx={{ display: 'grid', gridTemplateColumns: { xs: '64px minmax(0, 1fr)', sm: '88px minmax(0, 1fr)' }, columnGap: 2, rowGap: 1 }}
    >
      {/* Names: one per track, lined up with the tracks. */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: `${GAP}px` }}>
        {rows.map((row) => (
          <Typography key={row.name} variant="subtitle2" component="span" sx={{ height: TRACK, display: 'flex', alignItems: 'center' }}>
            {row.name}
          </Typography>
        ))}
      </Box>

      {/* Both tracks sit in one box, so the dashed overlap frame can stop exactly at the top and bottom of the tracks. */}
      <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: `${GAP}px` }}>
        {rows.map((row) => (
          <Box key={row.name} sx={{ position: 'relative', height: TRACK, borderRadius: 1, overflow: 'hidden', bgcolor: (t) => alpha(t.palette.primary.main, 0.06) }}>
            <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: at(row.times[0]), width: wide(...row.times), bgcolor: row.dim ? 'divider' : 'primary.main' }} />
          </Box>
        ))}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: at(1110),
            width: wide(1110, 1130),
            boxSizing: 'border-box',
            border: '2px dashed',
            borderColor: 'secondary.main',
            borderRadius: 1,
            pointerEvents: 'none',
          }}
        />
      </Box>

      <Box />
      <Box sx={{ position: 'relative', height: 20 }} aria-hidden>
        {hours.map((m) => (
          <Typography key={m} variant="caption" sx={{ position: 'absolute', left: at(m), transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
            {label(m)}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

export default DayStrip;
