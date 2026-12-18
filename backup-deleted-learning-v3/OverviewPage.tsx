// Frame 1: the learning path. What to study, in what order, and whether the goal is reachable.
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Step from '@mui/material/Step';
import StepContent from '@mui/material/StepContent';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, foundationsDone, headline, hoursOf, judge, lastDay, shortDate, toPlace, TOTAL_HOURS, type CourseId, type State } from './data';
import { oppositeLine, rowSx, sidePanel } from './learningTheme';
import { Joined, Section } from './Joined';
import { BarKey, CourseName, Line, StudyBar, TermBar, type Update } from './parts';
import { changedDays, GOAL_WEEKS, reorder } from './solutions';

// Is the goal still reachable? Always answered, in full sentences.
function verdict(state: State) {
  const { kind, needed, room, unplaced, goal, finish } = judge(state);
  const by = shortDate(goal);
  if (kind === 'place') {
    const missing = COURSE_IDS.filter((course) => toPlace(state, course) > 0)
      .map((course) => `${toPlace(state, course)} h of ${COURSES[course].name}`)
      .join(' and ');
    return {
      title: `${missing} not scheduled`,
      text: `You can still finish all three courses by ${by}. Choose when you will study ${unplaced === 1 ? 'this hour' : 'these hours'}.`,
    };
  }
  if (kind === 'short') {
    return {
      title: `You can't finish by ${by}`,
      text: `You still have ${needed} h of study left, but only ${room} h fit before then at ${state.hours} h a week. You can add study time or move the finish date.`,
    };
  }
  if (kind === 'ready') {
    // Say so honestly when the finish date has been moved past the four-week goal.
    const later = state.weeks > GOAL_WEEKS ? ` This is later than your four-week goal of ${shortDate(lastDay(GOAL_WEEKS))}.` : '';
    return {
      title: `On track to finish by ${by}`,
      text: `All ${needed} h left are scheduled. Your last study day is ${dayLabel(finish)}.${later}`,
    };
  }
  return headline(state);
}

// One course in the path.
function Course({ state, course }: { state: State; course: CourseId }) {
  const { hours } = COURSES[course];
  const got = hoursOf(state, course, 'done');
  const next = state.sessions.filter((s) => s.course === course && s.status === 'planned').map((s) => s.day);
  const finished = got >= hours;
  const locked = course === 'viz' && !foundationsDone(state);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box sx={{ ...rowSx, justifyContent: 'space-between', columnGap: 2 }}>
        <Typography variant="subtitle1" component="h3">
          <CourseName course={course} /> · {hours} h
        </Typography>
        {locked ? (
          <Chip size="small" icon={<LockOutlinedIcon />} label="Locked" />
        ) : (
          <Chip size="small" color="primary" label={finished ? 'Finished' : got > 0 ? 'In progress' : 'Not started'} />
        )}
      </Box>
      <StudyBar state={state} course={course} />
      {!finished && (
        <Typography variant="body2">
          {next.length ? `${locked ? 'Planned to start' : 'Next session'}: ${dayLabel(Math.min(...next))}` : 'No day chosen yet'}
        </Typography>
      )}
    </Box>
  );
}

export default function OverviewPage({ state, update, undo, onPlan }: { state: State; update: Update; undo?: () => void; onPlan: () => void }) {
  const { severity } = headline(state);
  const goal = verdict(state);
  const { done, needed, unplaced } = judge(state);
  const open = foundationsDone(state);
  const planned = state.sessions.filter((s) => s.status === 'planned');
  const upcoming = [...new Set(planned.map((s) => s.day))].sort((a, b) => a - b).slice(0, 4);

  // Rearranging: only the two foundation courses can swap places.
  const matches = (first: 'excel' | 'sql') => changedDays(state, reorder(state, first)).length === 0;
  const excelFirst = matches('excel');
  const sqlFirst = matches('sql');
  const nothingToSwap = excelFirst && sqlFirst;
  const order = nothingToSwap ? null : excelFirst ? 'excel' : sqlFirst ? 'sql' : null;
  const foundations: CourseId[] = state.first === 'sql' ? ['sql', 'excel'] : ['excel', 'sql'];

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
        <Joined>
          <Section>
            <Typography variant="h4" component="h1">
              Welcome back, Daniel
            </Typography>

            <Alert severity={severity} sx={{ alignItems: 'center', px: 4, py: 2.5, '& .MuiAlert-icon': { mr: 3 }, '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
              {/* The text on the left, the ghost button on the right, centred top to bottom.
                  On a narrow screen the button moves under the text. */}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', columnGap: 4, rowGap: 2 }}>
                <Box sx={{ flex: '1 1 260px' }}>
                  <AlertTitle sx={{ mb: 1.5 }}>{goal.title}</AlertTitle>
                  {goal.text}
                </Box>
                {severity !== 'success' && (
                  <Button variant="text" color="inherit" onClick={onPlan}>
                    Fix in Planner
                  </Button>
                )}
              </Box>
            </Alert>
          </Section>

          <Section>
            <Box component="section" aria-labelledby="path-title">
              <Typography variant="h6" component="h2" id="path-title" gutterBottom>
                Your learning path
              </Typography>
              <Typography sx={{ mb: 2 }}>Two steps, {TOTAL_HOURS} hours. Step 2 opens only when both courses in step 1 are finished.</Typography>
              <BarKey />
            </Box>

            {/* Both steps are always open, so the whole path is seen at once. */}
            <Stepper orientation="vertical" nonLinear activeStep={-1}>
              <Step expanded active>
                <StepLabel>
                  <Typography variant="subtitle1" component="span">
                    Step 1 · Foundations, take both
                  </Typography>
                </StepLabel>
                <StepContent>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: 2 }}>
                    <Box sx={{ ...rowSx, gap: 2 }}>
                      <Typography id="order-label">Rearrange:</Typography>
                      <ToggleButtonGroup size="small" exclusive color="primary" value={order} disabled={nothingToSwap} onChange={(_, first) => first && update(reorder(state, first))} aria-labelledby="order-label">
                        <ToggleButton value="excel" sx={{ whiteSpace: 'nowrap', px: 2 }}>
                          Excel first
                        </ToggleButton>
                        <ToggleButton value="sql" sx={{ whiteSpace: 'nowrap', px: 2 }}>
                          SQL first
                        </ToggleButton>
                      </ToggleButtonGroup>
                      {undo && (
                        <Button color="secondary" onClick={undo}>
                          Undo
                        </Button>
                      )}
                    </Box>
                    {foundations.map((course) => (
                      <Course key={course} state={state} course={course} />
                    ))}
                  </Box>
                </StepContent>
              </Step>
              <Step expanded active={open}>
                <StepLabel icon={open ? <LockOpenOutlinedIcon /> : <LockOutlinedIcon />}>
                  <Typography variant="subtitle1" component="span">
                    Step 2 · {open ? 'Open now' : 'Needs Excel and SQL first'}
                  </Typography>
                </StepLabel>
                <StepContent>
                  <Box sx={{ py: 2 }}>
                    <Course state={state} course="viz" />
                  </Box>
                </StepContent>
              </Step>
            </Stepper>
          </Section>
        </Joined>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={sidePanel}>
          <Box component="section" aria-labelledby="progress-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ mb: 3 }}>
              <TermBar state={state} />
            </Box>
            <Typography variant="h6" component="h2" id="progress-title">
              Learning progress
            </Typography>
            <Line label="Hours studied" value={`${done} h`} />
            <Line label="Hours to go" value={`${needed} h`} />
            <Line label="Of those, scheduled" value={`${needed - unplaced} h`} />
            <Line label="Weekly study goal" value={`${state.hours} h`} />
          </Box>

          {/* Inset by the same space as the text, so it does not touch the edges. */}
          <Divider sx={{ borderColor: oppositeLine, mx: { xs: 2.5, md: 4 } }} />

          <Box component="section" aria-labelledby="next-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="next-title">
              Next study days
            </Typography>
            {upcoming.length === 0 && <Typography>No study days planned.</Typography>}
            {upcoming.map((day) => (
              <Line key={day} label={dayLabel(day)} value={planned.filter((s) => s.day === day).map((s) => `${COURSES[s.course].short} ${s.hours} h`).join(' · ')} />
            ))}
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
}
