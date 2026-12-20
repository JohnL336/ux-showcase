import type { ReactNode } from 'react';
import { lightBlue } from '@mui/material/colors';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { oppositeLine, oppositeTint, sideColumn } from './learningTheme';
import { Counter } from './parts';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// The whole column uses hues of light blue, the opposite of the brown primary colour.
const ink = lightBlue[900];

// Chosen buttons are filled, so on and off are easy to tell apart.
const buttons = {
  '& .MuiToggleButton-root': { minHeight: { xs: 48, sm: 40 }, minWidth: 0, px: 0.5, color: ink, borderColor: lightBlue[800], bgcolor: 'transparent' },
  '& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover': { bgcolor: ink, color: '#ffffff' },
  // Buttons that cannot be pressed right now keep readable labels, on the column's tint instead of white.
  // Every line between two buttons is drawn once, by the button on its left. Overlapping borders
  // look thicker in some places than in others.
  '& .MuiToggleButtonGroup-grouped': { marginLeft: '0 !important', borderLeft: '0 !important' },
  '& .MuiToggleButtonGroup-grouped:first-of-type': { borderLeft: `1px solid ${lightBlue[800]} !important` },
  '& .MuiToggleButton-root.Mui-disabled': { color: ink, borderColor: lightBlue[800], opacity: 0.7 },
  '& .MuiToggleButton-root.Mui-selected.Mui-disabled': { bgcolor: oppositeLine, color: ink },
} as const;

// The number fields, in the same hues.
const field = {
  '& .MuiInputBase-root': { bgcolor: 'transparent' },
  '& .MuiOutlinedInput-root.MuiInputBase-root .MuiOutlinedInput-notchedOutline': { borderColor: `${lightBlue[800]} !important` },
  '& input, & .MuiIconButton-root:not(.Mui-disabled)': { color: ink },
} as const;

function Setting({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <Box role="group" aria-label={title}>
      <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {children}
      {note && (
        <Typography variant="caption" component="p" aria-live="polite" sx={{ mt: 0.5 }}>
          {note}
        </Typography>
      )}
    </Box>
  );
}

// Everything that shapes the automatic plan, in the tinted side column.
export default function PlanSettings({ rules, onRule, weeks, hours, ends, weeksMin, onWeeks, onHours, order, orderOff, orderNote, onOrder, off }: {
  rules: string[];
  onRule: (id: string, on: boolean) => void;
  weeks: number;
  hours: number;
  ends: string;
  weeksMin: number;
  onWeeks: (weeks: number) => void;
  onHours: (hours: number) => void;
  order: 'excel' | 'sql' | null;
  orderOff: boolean;
  orderNote: string;
  onOrder: (first: 'excel' | 'sql' | null) => void;
  off: boolean; // while a change is only previewed
}) {
  const days = DAYS.map((_, i) => i).filter((i) => !rules.includes(`off${i}`));

  // Only the pressed day changes. At least one day always stays on.
  function pickDays(next: number[]) {
    if (!next.length) return;
    const changed = DAYS.map((_, i) => i).find((i) => next.includes(i) !== days.includes(i));
    if (changed !== undefined) onRule(`off${changed}`, !next.includes(changed));
  }

  return (
    <Box component="section" aria-labelledby="plan-title" sx={{ ...sideColumn, display: 'flex', flexDirection: 'column', gap: 2.5, bgcolor: oppositeTint, color: ink, borderRadius: 2, p: { xs: 2.5, md: 3 } }}>
      <Typography variant="h6" component="h2" id="plan-title">
        Your study plan
      </Typography>

      <Setting title="Study days" note={`${days.length} ${days.length === 1 ? 'day' : 'days'} a week`}>
        <ToggleButtonGroup fullWidth size="small" value={days} disabled={off} onChange={(_, next: number[]) => pickDays(next)} sx={buttons}>
          {DAYS.map((name, i) => (
            <ToggleButton key={name} value={i} aria-label={name}>
              {name.slice(0, 2)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Setting>

      <Setting title="Pace">
        <ToggleButtonGroup exclusive fullWidth size="small" value={rules.includes('even') ? 'even' : 'early'} disabled={off} onChange={(_, next: string | null) => next && onRule('even', next === 'even')} sx={buttons}>
          <ToggleButton value="early">Finish early</ToggleButton>
          <ToggleButton value="even">Spread out</ToggleButton>
        </ToggleButtonGroup>
      </Setting>

      <Setting title="Longest day">
        <ToggleButtonGroup exclusive fullWidth size="small" value={rules.includes('one') ? 'one' : 'more'} disabled={off} onChange={(_, next: string | null) => next && onRule('one', next === 'one')} sx={buttons}>
          <ToggleButton value="one">1 h</ToggleButton>
          <ToggleButton value="more">{days.length <= 2 ? '3 h' : '2 h'}</ToggleButton>
        </ToggleButtonGroup>
      </Setting>

      <Setting title="First course" note={orderNote}>
        <ToggleButtonGroup exclusive fullWidth size="small" value={order} disabled={orderOff} onChange={(_, next: 'excel' | 'sql' | null) => onOrder(next)} sx={buttons}>
          <ToggleButton value="excel">Excel</ToggleButton>
          <ToggleButton value="sql">SQL</ToggleButton>
        </ToggleButtonGroup>
      </Setting>

      <Divider sx={{ borderColor: oppositeLine }} />

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <Setting title="Hours a week" note="The task sets 5 h">
          <Box sx={field}>
            <Counter size="small" label="hours a week" value={`${hours} h`} minusOff={off || hours <= 1} plusOff={off || hours >= 15} onMinus={() => onHours(hours - 1)} onPlus={() => onHours(hours + 1)} />
          </Box>
        </Setting>
        <Setting title="Term" note={`Ends ${ends}`}>
          <Box sx={field}>
            <Counter size="small" label="weeks in the term" value={`${weeks} wk`} minusOff={off || weeks <= weeksMin} plusOff={off || weeks >= 12} onMinus={() => onWeeks(weeks - 1)} onPlus={() => onWeeks(weeks + 1)} />
          </Box>
        </Setting>
      </Box>
    </Box>
  );
}
