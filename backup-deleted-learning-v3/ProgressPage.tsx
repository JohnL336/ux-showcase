// Frame 3: how it is going, and how to adjust the plan after a missed day or a change in free time.
import { useState } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, judge, lastDay, MAX_WEEKLY, shortDate, sum, weekOf, weekSum, type State } from './data';
import { rowSx, sidePanel } from './learningTheme';
import { Joined, Section } from './Joined';
import { BarKey, Counter, CourseName, Line, Status, StudyBar, TermBar, type Choose, type Update } from './parts';
import { GOAL_WEEKS, replan } from './solutions';

// "What if my free time changes?" The new plan is worked out and shown before anything changes.
function Availability({ state, update, undo }: { state: State; update: Update; undo?: () => void }) {
  const [hours, setHours] = useState(state.hours);
  const plan = hours === state.hours ? null : replan(state, hours);
  const goal = lastDay(GOAL_WEEKS);
  const late = plan ? plan.weeks - GOAL_WEEKS : 0;

  return (
    <Box component="section" aria-labelledby="time-title">
      <Typography variant="h6" component="h2" id="time-title" gutterBottom>
        Has your free time changed?
      </Typography>
      <Box sx={{ ...rowSx, justifyContent: 'space-between', gap: 2, mb: 2 }}>
        <Typography>Hours I can study each week (now {state.hours} h)</Typography>
        <Counter
          label="weekly hours"
          value={`${hours} h`}
          minusOff={hours <= 1}
          plusOff={hours >= MAX_WEEKLY}
          onMinus={() => setHours(hours - 1)}
          onPlus={() => setHours(hours + 1)}
        />
      </Box>

      <Box aria-live="polite">
        {!plan ? (
          <Box sx={{ ...rowSx, gap: 2 }}>
            <Typography>Change the number to see what happens to your finish date.</Typography>
            {undo && (
              <Button color="secondary" onClick={undo}>
                Undo last change
              </Button>
            )}
          </Box>
        ) : (
          <Alert severity={late > 0 ? 'warning' : 'success'} sx={{ '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
            <AlertTitle>
              At {hours} h a week you finish {dayLabel(plan.finish)}
            </AlertTitle>
            {late > 0
              ? `That is ${late} ${late === 1 ? 'week' : 'weeks'} after your four-week goal of ${shortDate(goal)}.`
              : `That is within your four-week goal of ${shortDate(goal)}.`}{' '}
            {plan.moved === 0 ? 'Your study days stay as they are.' : `${plan.moved} ${plan.moved === 1 ? 'day changes' : 'days change'} on your calendar.`}
            <Box sx={{ ...rowSx, justifyContent: 'flex-end', gap: 2, mt: 2 }}>
              <Button color="inherit" onClick={() => setHours(state.hours)}>
                Keep current plan
              </Button>
              <Button variant="contained" onClick={() => update(plan.next)}>
                Update my plan
              </Button>
            </Box>
          </Alert>
        )}
      </Box>
    </Box>
  );
}

export default function ProgressPage({ state, update, undo, onChoose }: { state: State; update: Update; undo?: () => void; onChoose: Choose }) {
  const current = weekOf(state.today);
  const missed = state.sessions.filter((s) => s.status === 'missed').sort((a, b) => a.day - b.day);
  const { unplaced } = judge(state);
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
              Progress and adjustments
            </Typography>

            <Status state={state} onChoose={onChoose} />
          </Section>

          <Section>
            <Box component="section" aria-labelledby="missed-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="h6" component="h2" id="missed-title">
                Missed sessions
              </Typography>
              {missed.length === 0 && <Typography>Nothing missed.</Typography>}
              {missed.map((s) => (
                <Box key={`${s.day}-${s.course}`} sx={{ ...rowSx, justifyContent: 'space-between', gap: 2 }}>
                  <Typography component="div">
                    <b>{dayLabel(s.day)}</b> · <CourseName course={s.course} /> · {s.hours} h
                  </Typography>
                  <Chip size="small" color="error" label="Missed" />
                </Box>
              ))}
              {missed.length > 0 && (
                <Typography>
                  {unplaced > 0
                    ? `Missed hours are not lost, but ${unplaced} h still need a new day. Pick a way to fit them in above.`
                    : 'Missed hours are not lost. Everything left already has a day on your calendar.'}
                </Typography>
              )}
            </Box>
          </Section>

          <Section>
            {/* Starts again from the current number after any change to the weekly hours. */}
            <Availability key={state.hours} state={state} update={update} undo={undo} />
          </Section>

          <Section>
            <Box component="section" aria-labelledby="course-title" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Typography variant="h6" component="h2" id="course-title">
                Course by course
              </Typography>
              <BarKey />
              {COURSE_IDS.map((course) => (
                <Box key={course}>
                  <Typography variant="subtitle1" component="h3" gutterBottom>
                    <CourseName course={course} /> · {COURSES[course].hours} h
                  </Typography>
                  <StudyBar state={state} course={course} />
                </Box>
              ))}
            </Box>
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
                      <TableCell align="right">Scheduled</TableCell>
                      <TableCell align="right">Missed</TableCell>
                      <TableCell align="right">Weekly goal</TableCell>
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
            </Box>
          </Section>
        </Joined>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={sidePanel}>
          <Box component="section" aria-labelledby="totals-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ mb: 3 }}>
              <TermBar state={state} />
            </Box>
            <Typography variant="h6" component="h2" id="totals-title">
              Totals
            </Typography>
            <Line label="Studied" value={`${sum(state.sessions.filter((s) => s.status === 'done'))} h`} />
            <Line label="Scheduled" value={`${sum(state.sessions.filter((s) => s.status === 'planned'))} h`} />
            <Line label="Not scheduled yet" value={`${unplaced} h`} />
            <Line label="Missed" value={`${sum(missed)} h`} />
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
}
