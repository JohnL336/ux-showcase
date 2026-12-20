import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { COURSE_IDS, COURSES, dayLabel, hoursOf, REMINDER_TIMES, sum, toPlace, weekOf, weekSum, type State } from './data';
import { courseColor } from './learningTheme';
import { CourseName, Line } from './parts';
import { Joined, Section } from './Joined';
import { sidePanel, sideColumn } from './learningTheme';

export type Reminders = { on: boolean; when: string };

export default function ProgressPage({ state, reminders, setReminders }: {
  state: State;
  reminders: Reminders;
  setReminders: (value: Reminders) => void;
}) {
  const current = weekOf(state.today);
  const missed = state.sessions.filter((s) => s.status === 'missed').sort((a, b) => a.day - b.day);
  const weeks = Array.from({ length: state.weeks }, (_, week) => ({
    week,
    done: weekSum(state, week, 'done'),
    planned: weekSum(state, week, 'planned'),
    missed: weekSum(state, week, 'missed'),
  }));

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
        <Joined>
          <Section>
            <Typography variant="h4" component="h1">
              Progress
            </Typography>
          </Section>
          <Section>
            <Box component="section" aria-labelledby="week-title">
              <Typography variant="h6" component="h2" id="week-title" gutterBottom>
                Week by week
              </Typography>
              <TableContainer tabIndex={0} role="region" aria-label="Weeks table">
                <Table sx={{ minWidth: 520 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Week</TableCell>
                      <TableCell align="right">Studied</TableCell>
                      <TableCell align="right">Planned</TableCell>
                      <TableCell align="right">Missed</TableCell>
                      <TableCell align="right">Weekly limit</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {weeks.map((w) => (
                      <TableRow key={w.week} selected={w.week === current}>
                        <TableCell component="th" scope="row">
                          Week {w.week + 1}
                          {w.week === current && ' (now)'}
                        </TableCell>
                        <TableCell align="right">{w.done} h</TableCell>
                        <TableCell align="right">{w.planned} h</TableCell>
                        <TableCell align="right" sx={w.missed > 0 ? { color: 'error.main', fontWeight: 600 } : undefined}>
                          {w.missed} h
                        </TableCell>
                        <TableCell align="right">{state.hours} h</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="caption" component="p" sx={{ mt: 1 }}>
                Studied hours are done. Planned hours are scheduled but not studied yet. Missed hours do not count as studied, but they still use up that week’s limit.
              </Typography>
            </Box>
          </Section>
          <Section>
            <Box component="section" aria-labelledby="course-title">
              <Typography variant="h6" component="h2" id="course-title" gutterBottom>
                Course by course
              </Typography>
              <TableContainer tabIndex={0} role="region" aria-label="Course by course table">
                <Table sx={{ minWidth: 560 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Course</TableCell>
                      <TableCell>Progress</TableCell>
                      <TableCell align="right">Planned</TableCell>
                      <TableCell align="right">Not planned</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {COURSE_IDS.map((course) => {
                      const { name, hours } = COURSES[course];
                      const got = hoursOf(state, course, 'done');
                      const planned = Math.min(hoursOf(state, course, 'planned'), hours - got);
                      return (
                        <TableRow key={course}>
                          <TableCell component="th" scope="row"><CourseName course={course} /></TableCell>
                          <TableCell sx={{ minWidth: 150 }}>
                            <Typography>
                              {got} of {hours} h studied
                            </Typography>
                            <LinearProgress variant="determinate" sx={{ bgcolor: alpha(courseColor[course], 0.3), '& .MuiLinearProgress-bar': { bgcolor: courseColor[course] } }} value={(got / hours) * 100} aria-label={`${name}: ${got} of ${hours} hours studied`} />
                          </TableCell>
                          <TableCell align="right">{planned} h</TableCell>
                          <TableCell align="right">{toPlace(state, course)} h</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Section>
          <Section>
            <Box component="section" aria-labelledby="reminder-title">
              <Typography variant="h6" component="h2" id="reminder-title" gutterBottom>
                Reminders
              </Typography>
              <FormControlLabel control={<Switch checked={reminders.on} onChange={(e) => setReminders({ ...reminders, on: e.target.checked })} />} label="Remind me" />
              {reminders.on && (
                <Box sx={{ mt: 1, maxWidth: 360 }}>
                  <TopField select size="small" label="When" value={reminders.when} onChange={(e) => setReminders({ ...reminders, when: e.target.value })}>
                    {REMINDER_TIMES.map((time) => (
                      <MenuItem key={time} value={time}>
                        {time}
                      </MenuItem>
                    ))}
                  </TopField>
                </Box>
              )}
            </Box>
          </Section>
        </Joined>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={sideColumn}>
          <Box sx={sidePanel}>
            <Box component="section" aria-labelledby="missed-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="h6" component="h2" id="missed-title">
                Missed sessions
              </Typography>
              {missed.length === 0 && <Typography>Nothing missed.</Typography>}
              {missed.map((s) => (
                <Box key={`${s.day}-${s.course}`}>
                  <Typography component="div" sx={{ fontWeight: 600 }}>
                    {dayLabel(s.day)} <Chip size="small" color="error" label="Missed" />
                  </Typography>
                  <Typography>
                    <CourseName course={s.course} /> · {s.hours} h
                  </Typography>
                </Box>
              ))}
              {missed.length > 0 && <Typography variant="caption">Missed hours are not lost. Give them a new day in the Planner.</Typography>}
            </Box>

            <Box component="section" aria-labelledby="totals-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="h6" component="h2" id="totals-title">
                Totals
              </Typography>
              <Line label="Studied" value={`${sum(state.sessions.filter((s) => s.status === 'done'))} h`} />
              <Line label="Planned" value={`${sum(state.sessions.filter((s) => s.status === 'planned'))} h`} />
              <Line label="Missed" value={`${sum(missed)} h`} />
            </Box>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
}
