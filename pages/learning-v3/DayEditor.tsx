import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { changeHour, COURSE_IDS, COURSES, dayLabel, hoursOn, whyNot, type State } from './data';
import { Counter, CourseName, type Update } from './parts';

// Everything on one day. Each course is changed on its own, one hour at a time.
export default function DayEditor({ state, day, update }: { state: State; day: number; update: Update }) {
  const past = day < state.today;
  const records = state.sessions.filter((s) => s.day === day && s.status !== 'planned');

  return (
    // No visible title: the chosen day is outlined on the calendar. Screen readers still hear its date.
    <Box component="section" aria-live="polite" aria-label={`Study hours on ${dayLabel(day)}`}>

      {past ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {records.length === 0 && <Typography variant="body2">This day has passed. Nothing was planned.</Typography>}
          {records.map((record) => (
            // Three lines: the course, what happened, and the button that corrects it.
            <Box key={record.course} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <Typography variant="body2">
                <CourseName course={record.course} />
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {record.hours} h · {record.status === 'done' ? 'studied' : 'missed'}
              </Typography>
              <Button color="secondary"
                size="small"
                variant="outlined"
                sx={{ mt: 1 }}
                onClick={() => update({ ...state, sessions: state.sessions.map((s) => (s === record ? { ...s, status: s.status === 'done' ? 'missed' : 'done' } : s)) })}
              >
                {record.status === 'done' ? 'Mark as missed' : 'I did study it'}
              </Button>
            </Box>
          ))}
        </Box>
      ) : (
        // One row for each course, laid out like the switches above: control first, then its name.
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {COURSE_IDS.map((course) => {
            const hours = hoursOn(state, day, course);
            const name = COURSES[course].name;
            return (
              <Box key={course} sx={{ display: 'flex', alignItems: 'center', flexDirection: { xs: 'row-reverse', sm: 'row' }, justifyContent: { xs: 'space-between', sm: 'flex-start' }, gap: 0.5, ml: { sm: -0.75 }, py: { xs: 0.5, sm: 0 } }}>
                <Counter
                  ghost
                  label={name}
                  value={`${hours} h`}
                  minusOff={hours === 0}
                  plusOff={whyNot(state, day, course) !== null}
                  onMinus={() => update(changeHour(state, day, course, -1))}
                  onPlus={() => update(changeHour(state, day, course, 1))}
                />
                <Typography variant="body2" sx={{ minWidth: 0, whiteSpace: { sm: 'nowrap' }, typography: { xs: 'body2', sm: 'body2' } }}><CourseName course={course} /></Typography>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
