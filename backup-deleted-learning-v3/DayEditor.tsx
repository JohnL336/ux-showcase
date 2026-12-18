import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { changeHour, COURSE_IDS, COURSES, dayLabel, foundationsDone, hoursOn, whyNot, type State } from './data';
import { rowSx } from './learningTheme';
import { Counter, CourseName, type Update } from './parts';

// Everything on one day. Each course is changed on its own, one hour at a time.
export default function DayEditor({ state, day, update }: { state: State; day: number; update: Update }) {
  const past = day < state.today;
  const records = state.sessions.filter((s) => s.day === day && s.status !== 'planned');

  return (
    <Box component="section" aria-live="polite" aria-labelledby="day-title">
      <Typography variant="h6" component="h2" id="day-title" gutterBottom>
        {dayLabel(day)}
        {day === state.today ? ' · today' : ''}
      </Typography>

      {past ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {records.length === 0 && <Typography>This day has passed. Nothing was planned.</Typography>}
          {records.map((record) => (
            <Box key={record.course} sx={{ ...rowSx, justifyContent: 'space-between', gap: 2 }}>
              <Typography>
                <b><CourseName course={record.course} /></b> · {record.hours} h · {record.status === 'done' ? 'studied' : 'missed'}
              </Typography>
              <Button color="secondary"
                variant="outlined"
                disabled={record.course === 'viz' && record.status === 'missed' && !foundationsDone(state)}
                onClick={() => update({ ...state, sessions: state.sessions.map((s) => (s === record ? { ...s, status: s.status === 'done' ? 'missed' : 'done' } : s)) })}
              >
                {record.status === 'done' ? 'Mark as missed' : 'I did study it'}
              </Button>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {COURSE_IDS.map((course) => {
            const hours = hoursOn(state, day, course);
            const reason = whyNot(state, day, course);
            const name = COURSES[course].name;
            return (
              <Box key={course}>
                <Box sx={{ ...rowSx, justifyContent: 'space-between', gap: 2 }}>
                  <Typography sx={{ fontWeight: 600 }}><CourseName course={course} /></Typography>
                  <Counter
                    label={name}
                    value={`${hours} h`}
                    minusOff={hours === 0}
                    plusOff={reason !== null}
                    onMinus={() => update(changeHour(state, day, course, -1))}
                    onPlus={() => update(changeHour(state, day, course, 1))}
                  />
                </Box>
                {reason && (
                  <Typography variant="caption" component="p">
                    {reason}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
