import type { ReactNode } from 'react';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { COURSES, shortDate, type CourseId, type State } from './data';
import { courseColor } from './learningTheme';

export type Update = (next: State) => void;

// A dot in the course's colour, in front of its name.
export function CourseName({ course }: { course: CourseId }) {
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <Box component="span" aria-hidden sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: courseColor[course], flexShrink: 0 }} />
      {COURSES[course].name}
    </Box>
  );
}

// One "label: value" line.
export function Line({ label, value }: { label: ReactNode; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography>{label}</Typography>
      <Typography sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );
}

// A standard outlined number field, with minus and plus inside it.
export function Counter({ value, label, onMinus, onPlus, minusOff, plusOff, size, ghost }: {
  value: string;
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusOff?: boolean;
  plusOff?: boolean;
  size?: 'small';
  ghost?: boolean; // no box around it
}) {
  if (ghost) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <IconButton size="small" sx={{ width: { xs: 48, sm: 'auto' }, height: { xs: 48, sm: 'auto' } }} aria-label={`Less: ${label}`} disabled={minusOff} onClick={onMinus}>
          <RemoveIcon fontSize="small" />
        </IconButton>
        <Typography variant="body2" component="span" sx={{ minWidth: 28, textAlign: 'center', whiteSpace: 'nowrap' }}>
          {value}
        </Typography>
        <IconButton size="small" sx={{ width: { xs: 48, sm: 'auto' }, height: { xs: 48, sm: 'auto' } }} aria-label={`More: ${label}`} disabled={plusOff} onClick={onPlus}>
          <AddIcon fontSize="small" />
        </IconButton>
      </Box>
    );
  }
  return (
    <TextField
      value={value}
      size={size}
      sx={{ width: size ? 144 : 176, flexShrink: 0 }}
      slotProps={{
        htmlInput: { 'aria-label': label, style: { textAlign: 'center' } },
        input: {
          readOnly: true,
          startAdornment: (
            <InputAdornment position="start">
              <IconButton size={size} edge="start" aria-label={`Less: ${label}`} disabled={minusOff} onClick={onMinus}>
                <RemoveIcon />
              </IconButton>
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton size={size} edge="end" aria-label={`More: ${label}`} disabled={plusOff} onClick={onPlus}>
                <AddIcon />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

// How far through the term, in days.
export function TermBar({ state }: { state: State }) {
  const total = state.weeks * 7;
  const passed = Math.min(state.today, total);
  return (
    <Box>
      <Typography variant="h6" component="p">
        {total - passed} days left
      </Typography>
      <Typography sx={{ mb: 1 }}>
        {passed} of {total} days passed · ends {shortDate(total - 1)}
      </Typography>
      <LinearProgress variant="determinate" value={(passed / total) * 100} aria-label={`${passed} of ${total} days passed`} />
    </Box>
  );
}
