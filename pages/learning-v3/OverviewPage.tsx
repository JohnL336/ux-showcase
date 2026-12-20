import { alpha } from '@mui/material/styles';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, hoursOf, judge, shortDate, TOTAL_HOURS, type CourseId, type State } from './data';
import { courseColor } from './learningTheme';
import { CourseName, Line, TermBar } from './parts';
import { Joined, Section } from './Joined';
import { oppositeLine, sidePanel, sideColumn } from './learningTheme';

const NEEDS: Record<CourseId, string> = { excel: 'nothing', sql: 'nothing', viz: 'Excel and SQL' };

export default function OverviewPage({ state, onPlan }: { state: State; onPlan: () => void }) {
  const { done, kind, needed, room, goal } = judge(state);
  const foundations = (['excel', 'sql'] as const).every((c) => hoursOf(state, c, 'done') === COURSES[c].hours);
  const planned = state.sessions.filter((s) => s.status === 'planned');
  const upcoming = [...new Set(planned.map((s) => s.day))].sort((a, b) => a - b).slice(0, 4);

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
        <Joined>
          <Section>
            <Typography variant="h4" component="h1">
              Welcome back, Daniel
            </Typography>

            {/* Green while Daniel can still finish in time, yellow when he has fallen too far behind. */}
            {kind !== 'short' && (
              <Alert severity="success" sx={{ alignItems: 'center', px: 4, py: 2.5, '& .MuiAlert-icon': { mr: 3 } }}>
                <AlertTitle sx={{ mb: 0.75 }}>{kind === 'finished' ? 'Path complete' : 'On track'}</AlertTitle>
                {kind === 'finished' ? 'You have studied all three courses.' : `You can finish all three courses by ${shortDate(goal)}.`}
              </Alert>
            )}
            {kind === 'short' && (
              <Alert severity="warning" sx={{ alignItems: 'center', px: 4, py: 2.5, '& .MuiAlert-icon': { mr: 3 }, '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
                {/* The text on the left, the ghost button on the right, centred top to bottom.
                    On a narrow screen the button moves under the text. */}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', columnGap: 4, rowGap: 2 }}>
                  <Box sx={{ flex: '1 1 260px' }}>
                    <AlertTitle sx={{ mb: 0.75 }}>You can't finish by {shortDate(goal)}</AlertTitle>
                    You still have {needed} h of study left, but only {room} h fit before then at {state.hours} h a week. You can move the finish date.
                  </Box>
                </Box>
              </Alert>
            )}
          </Section>
          <Section>
            <Box component="section" aria-labelledby="path-title">
              <Typography variant="h6" component="h2" id="path-title" gutterBottom>
                Your learning path
              </Typography>
              <Typography sx={{ mb: 2 }}>Data Visualization opens when both foundation courses are finished.</Typography>
              <List disablePadding>
                {COURSE_IDS.map((course, i) => {
                  const { name, hours } = COURSES[course];
                  const got = hoursOf(state, course, 'done');
                  const next = planned.filter((s) => s.course === course).map((s) => s.day);
                  const finished = got === hours;
                  const locked = course === 'viz' && !foundations;
                  return (
                    <ListItem key={course} disableGutters divider={i < COURSE_IDS.length - 1} sx={{ display: 'block', py: 2 }}>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontWeight: 600 }}>
                          <CourseName course={course} />
                        </Typography>
                        <Chip size="small" color={locked ? 'default' : 'primary'} icon={locked ? <LockOutlinedIcon /> : undefined} label={finished ? 'Finished' : locked ? 'Locked' : got > 0 ? 'In progress' : 'Not started'} />
                      </Box>
                      <Typography variant="body2" sx={{ mt: 0.5, mb: 1 }}>
                        {got} of {hours} h · Needs {NEEDS[course]} first · {finished ? 'Finished' : next.length ? `Next: ${dayLabel(Math.min(...next))}` : 'No day planned'}
                      </Typography>
                      <LinearProgress variant="determinate" sx={{ height: 8, borderRadius: 1, bgcolor: alpha(courseColor[course], 0.3), '& .MuiLinearProgress-bar': { bgcolor: courseColor[course] } }} value={(got / hours) * 100} aria-label={`${name}: ${got} of ${hours} hours studied`} />
                    </ListItem>
                  );
                })}
              </List>
              <Button variant="contained" size="large" fullWidth onClick={onPlan} sx={{ mt: 2 }}>
                Plan study days
              </Button>
            </Box>
          </Section>
        </Joined>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={sideColumn}>
          <Box sx={sidePanel}>
            <Box component="section" aria-labelledby="progress-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ mb: 3 }}>
                <TermBar state={state} />
              </Box>
              <Typography variant="h6" component="h2" id="progress-title">
                Learning progress
              </Typography>
              <Line label="Hours studied" value={`${done} h`} />
              <Line label="Hours to go" value={`${TOTAL_HOURS - done} h`} />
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
        </Box>
      </Grid>
    </Grid>
  );
}
