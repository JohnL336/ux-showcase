import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { LETTER_COLORS } from './colors';
import { clock, range } from './data';
import { Letter } from './parts';
import type { Bar, GanttRow } from './rows';

const FIRST = 9 * 60;

// Each row has its own colour. The look says the state: filled, striped, outlined.
function fill({ look }: Bar, color: string) {
  if (look === 'calendar') return { bgcolor: 'primary.light', color: 'text.primary' };
  if (look === 'optional') return { bgcolor: 'background.paper', border: '2px dashed', borderColor: color, color: 'text.primary' };
  if (look === 'waiting') return { bgcolor: 'background.paper', border: '2px dashed', borderColor: color, color: 'text.primary' };
  if (look === 'tentative') return { border: '2px solid', borderColor: color, color: 'text.primary', background: `repeating-linear-gradient(45deg, #fff 0 8px, ${alpha(color, 0.25)} 8px 16px)` };
  return { bgcolor: color, color: '#fff' };
}

// The day drawn left to right: one row per item, time along the top.
// On a phone each row shows only its letter, so the times fit on the screen.
export function Gantt({ rows, last = 13 * 60 }: { rows: GanttRow[]; last?: number }) {
  const hours = Array.from({ length: (last - FIRST) / 60 + 1 }, (_, i) => FIRST + i * 60);
  const at = (t: number) => `${((t - FIRST) / (last - FIRST)) * 100}%`;
  const place = (start: number, end: number) => ({ position: 'absolute' as const, left: at(start), width: `${((end - start) / (last - FIRST)) * 100}%` });
  // A long day has narrow bars, so it carries shorter labels (phones always do).
  const long = last - FIRST > 5 * 60;
  const template = { display: 'grid', gridTemplateColumns: { xs: '32px minmax(0, 1fr)', sm: '112px minmax(0, 1fr)' }, columnGap: { xs: 2, sm: 3 } };

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ minWidth: { xs: long ? 440 : 0, sm: 560 }, pr: 2.5, pb: 1 }}>
        <Box sx={template}>
          <span />
          <Box sx={{ position: 'relative', height: 28 }}>
            {hours.map((h) => (
              <Typography key={h} variant="caption" sx={{ position: 'absolute', left: at(h), transform: 'translateX(-50%)' }}>
                {clock(h)}
              </Typography>
            ))}
          </Box>
        </Box>
        {rows.map((row) => (
          <Box key={row.key} sx={{ ...template, alignItems: 'center', py: 0.5, borderTop: 1, borderColor: 'divider', '&:last-child': { borderBottom: 1, borderColor: 'divider' } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
              <Letter letter={row.letter} />
              {/* Hidden from view on a phone, still read out by screen readers. */}
              <Box sx={{ minWidth: 0, position: { xs: 'absolute', sm: 'static' }, width: { xs: '1px', sm: 'auto' }, overflow: 'hidden', clipPath: { xs: 'inset(50%)', sm: 'none' }, whiteSpace: { xs: 'nowrap', sm: 'normal' } }}>
                <Typography variant="body2" component="p" sx={{ lineHeight: 'normal', whiteSpace: { sm: 'pre-line' } }}>
                  {row.title.replace(' ', '\n')}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ position: 'relative', height: 48 }}>
              {hours.map((h) => (
                <Box key={h} sx={{ position: 'absolute', top: 0, bottom: 0, left: at(h), borderLeft: 1, borderColor: 'divider' }} />
              ))}
              {row.bars.map((bar) => (
                <Box
                  key={bar.key}
                  title={bar.text === range(bar.start, bar.end) ? bar.text : `${bar.text} ${range(bar.start, bar.end)}`}
                  sx={{ ...place(bar.start, bar.end), top: 6, bottom: 6, borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 0.5, overflow: 'hidden', ...fill(bar, LETTER_COLORS[row.letter]) }}
                >
                  <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{long ? (bar.short ?? bar.text) : bar.text}</Box>
                    <Box component="span" sx={{ display: { sm: 'none' } }}>{bar.short ?? bar.text}</Box>
                  </Typography>
                </Box>
              ))}
              {row.marks?.map((m, n) => (
                <Box key={n} sx={{ ...place(m.start, m.end), bottom: 0, height: 4, borderRadius: 1, bgcolor: 'error.main' }} />
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
