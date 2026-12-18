import type { ReactNode } from 'react';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { COURSES, headline, hoursOf, shortDate, toPlace, type CourseId, type State } from './data';
import { courseColor, rowSx } from './learningTheme';
import { solutions } from './solutions';

export type Update = (next: State) => void;
// Picks one of the banner's choices, to be previewed on the calendar.
export type Choose = (id: string) => void;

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

// "Will I make it?", with the ways to put it right when the answer is "not as it stands".
export function Status({ state, onChoose, chosen }: { state: State; onChoose: Choose; chosen?: string | null }) {
  const { severity, title, text } = headline(state);
  const options = solutions(state);

  return (
    <Alert severity={severity} sx={{ '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
      <AlertTitle>{title}</AlertTitle>
      {text}
      {options.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          {options.map((option) => (
            <Box key={option.id} sx={{ ...rowSx, justifyContent: 'space-between', gap: 2 }}>
              <Typography sx={{ flex: '1 1 220px' }}>{option.detail}</Typography>
              <Button variant={chosen === option.id ? 'contained' : 'outlined'} color={chosen === option.id ? 'primary' : 'secondary'} aria-pressed={chosen === option.id} onClick={() => onChoose(option.id)}>
                {option.label}
              </Button>
            </Box>
          ))}
          <Typography variant="caption">Nothing changes until you have seen the preview and confirmed it.</Typography>
        </Box>
      )}
    </Alert>
  );
}

// A course's estimated hours as one bar: studied (solid), scheduled on the calendar (striped),
// and not scheduled yet (pale).
const striped = (colour: string) => `repeating-linear-gradient(135deg, ${colour} 0 4px, ${alpha(colour, 0.25)} 4px 8px)`;

export function StudyBar({ state, course }: { state: State; course: CourseId }) {
  const { name, hours } = COURSES[course];
  const done = hoursOf(state, course, 'done');
  const waiting = toPlace(state, course);
  const scheduled = Math.max(0, hours - done - waiting);
  const colour = courseColor[course];
  return (
    <Box>
      <Box
        role="img"
        aria-label={`${name}: ${hours} hours in total, ${done} studied, ${scheduled} scheduled, ${waiting} not scheduled`}
        sx={{ display: 'flex', height: 12, borderRadius: 1, overflow: 'hidden', bgcolor: alpha(colour, 0.15) }}
      >
        <Box sx={{ width: `${(done / hours) * 100}%`, bgcolor: colour }} />
        <Box sx={{ width: `${(scheduled / hours) * 100}%`, backgroundImage: striped(colour) }} />
      </Box>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        {done} h studied · {scheduled} h scheduled{waiting > 0 && <b> · {waiting} h not scheduled</b>}
      </Typography>
    </Box>
  );
}

// What the three parts of the bar mean.
export function BarKey() {
  const colour = courseColor.sql;
  const items = [
    { label: 'Studied', sx: { bgcolor: colour } },
    { label: 'Scheduled on a day', sx: { backgroundImage: striped(colour) } },
    { label: 'Estimated, no day yet', sx: { bgcolor: alpha(colour, 0.15) } },
  ];
  return (
    <Box sx={{ ...rowSx, columnGap: 3 }}>
      {items.map((item) => (
        <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box aria-hidden sx={{ width: 24, height: 12, borderRadius: 0.5, ...item.sx }} />
          <Typography variant="body2">{item.label}</Typography>
        </Box>
      ))}
    </Box>
  );
}

// A number with minus and plus.
export function Counter({ value, label, onMinus, onPlus, minusOff, plusOff }: {
  value: string;
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusOff?: boolean;
  plusOff?: boolean;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
      <IconButton aria-label={`Less: ${label}`} disabled={minusOff} onClick={onMinus}>
        <RemoveIcon />
      </IconButton>
      <Typography variant="subtitle1" component="span" sx={{ minWidth: 40, textAlign: 'center', whiteSpace: 'nowrap' }}>
        {value}
      </Typography>
      <IconButton aria-label={`More: ${label}`} disabled={plusOff} onClick={onPlus}>
        <AddIcon />
      </IconButton>
    </Box>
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
