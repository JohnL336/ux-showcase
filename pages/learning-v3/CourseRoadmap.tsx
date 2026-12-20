import CheckIcon from '@mui/icons-material/Check';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { COURSE_IDS, COURSES, dayLabel, hoursOf, toPlace, type State } from './data';
import { courseColor } from './learningTheme';
import { CourseName } from './parts';

// The three courses in order: how far each one is, when it ends, and what is still locked.
export default function CourseRoadmap({ state }: { state: State }) {
  const order = state.first === 'sql' ? (['sql', 'excel', 'viz'] as const) : COURSE_IDS;
  const lastPlanned = (ids: readonly string[]) =>
    Math.max(-1, ...state.sessions.filter((s) => s.status === 'planned' && ids.includes(s.course)).map((s) => s.day));
  const basicsEnd = lastPlanned(['excel', 'sql']);
  const basicsStudied = (['excel', 'sql'] as const).every((id) => hoursOf(state, id, 'done') === COURSES[id].hours);

  return (
    <Block title="Your courses">
      {order.map((id) => {
        const done = hoursOf(state, id, 'done');
        const total = COURSES[id].hours;
        const end = lastPlanned([id]);
        const locked = id === 'viz' && !basicsStudied;
        const when =
          done === total ? 'Finished'
            : toPlace(state, id) > 0 ? `${toPlace(state, id)} h still need a day`
              : `Ends ${dayLabel(end)}`;
        return (
          <Box key={id}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Typography variant="subtitle2" component="p">
                <CourseName course={id} />
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                {done} of {total} h
              </Typography>
            </Box>
            <LinearProgress variant="determinate" value={(done / total) * 100} aria-label={`${COURSES[id].name}: ${done} of ${total} h studied`} sx={{ my: 1, height: 8, borderRadius: 1, bgcolor: alpha(courseColor[id], 0.3), '& .MuiLinearProgress-bar': { bgcolor: courseColor[id] } }} />
            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
              {done === total && <CheckIcon color="success" sx={{ fontSize: 16 }} />}
              {locked && <LockOutlinedIcon aria-hidden sx={{ fontSize: 16 }} />}
              <span>
                {locked && basicsEnd >= 0 ? `Unlocks after ${dayLabel(basicsEnd)}, when Excel and SQL end. ` : ''}
                {when}
              </span>
            </Typography>
          </Box>
        );
      })}
    </Block>
  );
}
