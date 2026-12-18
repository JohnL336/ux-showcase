import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { CALL_STARTS, DAY_END, DAY_START, range, time } from './data';

const at = (m: number) => `${((m - DAY_START) / (DAY_END - DAY_START)) * 100}%`;
const wide = (a: number, b: number) => `${((b - a) / (DAY_END - DAY_START)) * 100}%`;

// Grey stripes mean "cannot be booked" or "nothing booked".
export const STRIPES = 'repeating-linear-gradient(135deg, #eceef1 0 5px, #f8f9fa 5px 10px)';

export type TimelineBlock = { times: [number, number]; color: string; text: string };
export type TimelineRow = { key: string; label: ReactNode; description: string; blocks: TimelineBlock[] };

// On phones each name sits above its bar, so the bar gets the full width and these empty cells go.
const spacer = { display: { xs: 'none', sm: 'block' } };

// Rows of bars from 08:00 to 18:00, with the two video calls drawn across all of them.
function Timeline({ rows, length }: { rows: TimelineRow[]; length: number }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '120px minmax(0, 1fr)' }, columnGap: 1.5, rowGap: { xs: 0.5, sm: 1 }, alignItems: 'center' }}>
      <Box sx={spacer} />
      <Box sx={{ position: 'relative', height: 20 }} aria-hidden>
        {CALL_STARTS.map((start, i) => (
          <Typography key={start} variant="caption" sx={{ position: 'absolute', left: at(start), fontWeight: 600, whiteSpace: 'nowrap' }}>
            Call {i + 1}
          </Typography>
        ))}
      </Box>

      {rows.map((row) => (
        <Box key={row.key} sx={{ display: 'contents' }}>
          <Box sx={{ mt: { xs: 0.75, sm: 0 } }}>{row.label}</Box>
          <Box role="img" aria-label={row.description} sx={{ position: 'relative', height: 34, borderRadius: 1, background: STRIPES, overflow: 'hidden' }}>
            {row.blocks.map((block) => (
              <Box
                key={block.times[0]}
                title={`${block.text} ${range(block.times)}`}
                sx={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: at(block.times[0]),
                  width: wide(...block.times),
                  bgcolor: block.color,
                  border: '1px solid #fff',
                  borderRadius: 1,
                  px: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Typography variant="caption" noWrap>
                  {block.text}
                </Typography>
              </Box>
            ))}
            {CALL_STARTS.map((start) => (
              <Box
                key={start}
                sx={{ position: 'absolute', top: 0, bottom: 0, left: at(start), width: wide(start, start + length), border: '2px dashed #1f1f22', borderRadius: 1, pointerEvents: 'none' }}
              />
            ))}
          </Box>
        </Box>
      ))}

      <Box sx={spacer} />
      <Box sx={{ position: 'relative', height: 18 }} aria-hidden>
        {[DAY_START, 600, 720, 840, 960, DAY_END].map((m) => (
          <Typography
            key={m}
            variant="caption"
            sx={{ position: 'absolute', left: at(m), color: 'text.secondary', '@media (max-width: 359px)': { display: m === 600 || m === 960 ? 'none' : 'inline' }, transform: m === DAY_START ? 'none' : m === DAY_END ? 'translateX(-100%)' : 'translateX(-50%)' }}
          >
            {time(m)}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

export default Timeline;
