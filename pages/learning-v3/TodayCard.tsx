import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { dayLabel, sum, weekOf, weekRegular, weekSum, type State } from './data';
import { CourseName } from './parts';

// What to study now, with one press to record it, and how this week is going.
export default function TodayCard({ state, onLog, off }: { state: State; onLog: (status: 'done' | 'missed') => void; off?: boolean }) {
  const ahead = state.sessions.filter((s) => s.status === 'planned' && s.day >= state.today);
  const day = Math.min(...ahead.map((s) => s.day));
  const list = ahead.filter((s) => s.day === day);
  const today = day === state.today;
  const week = weekOf(state.today);
  const done = weekSum(state, week, 'done');
  const planned = weekRegular(state, week);
  const title = !list.length ? 'Nothing scheduled' : `${today ? 'Today' : 'Next session'} · ${dayLabel(day)}`;

  return (
    <Block id="today" title={title}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 3 }}>
        <Box sx={{ flex: '1 1 220px' }}>
          {list.length ? (
            <>
              <Typography variant="h4" component="p">
                {sum(list)} h
              </Typography>
              {list.map((s) => (
                <Typography key={s.course} component="p">
                  <CourseName course={s.course} /> · {s.hours} h
                </Typography>
              ))}
            </>
          ) : (
            <Typography>No study days are planned from today on.</Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <CircularProgress variant="determinate" value={100} size={80} thickness={5} aria-hidden sx={{ color: 'primary.light' }} />
            <CircularProgress variant="determinate" value={planned ? (done / planned) * 100 : 0} size={80} thickness={5} aria-label={`${done} of ${planned} h studied this week`} sx={{ position: 'absolute', left: 0 }} />
            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="subtitle2" component="span">
                {done}/{planned} h
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2">
            studied
            <br />
            this week
          </Typography>
        </Box>
      </Box>
      {today && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button variant="contained" startIcon={<CheckIcon />} disabled={off} onClick={() => onLog('done')}>
            I studied this
          </Button>
          <Button variant="outlined" color="secondary" disabled={off} onClick={() => onLog('missed')}>
            I can't today
          </Button>
        </Box>
      )}
    </Block>
  );
}
