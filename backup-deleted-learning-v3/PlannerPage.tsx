import { useRef } from 'react';
import UndoIcon from '@mui/icons-material/Undo';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import Calendar from './Calendar';
import { COURSE_IDS, dayLabel, headline, judge, MAX_WEEKLY, REMINDER_TIMES, shortDate, toPlace, weekOf, weekRegular, weekSum, type State } from './data';
import DayEditor from './DayEditor';
import { rowSx } from './learningTheme';
import { Counter, CourseName, Line, Status, TermBar, type Update } from './parts';
import { changedDays, solutions } from './solutions';
import { Joined, Section } from './Joined';
import { sidePanel } from './learningTheme';

export type Reminders = { on: boolean; when: string };

// One week against the weekly goal: studied (solid), scheduled (lighter), free (pale).
function WeekLoad({ state, week }: { state: State; week: number }) {
  const done = weekSum(state, week, 'done');
  const planned = weekSum(state, week, 'planned');
  const now = weekOf(state.today);
  const over = week >= now && weekRegular(state, week) > state.hours;
  const full = Math.max(state.hours, done + planned);
  const free = state.hours - weekRegular(state, week);
  const words = week < now
    ? `${done} h studied`
    : `${done + planned} of ${state.hours} h · ${over ? `${weekRegular(state, week) - state.hours} h too many` : free > 0 ? `${free} h free` : 'full'}`;
  return (
    <Box>
      <Box sx={{ ...rowSx, justifyContent: 'space-between', columnGap: 2 }}>
        <Typography sx={{ fontWeight: week === now ? 600 : 400 }}>
          Week {week + 1} · {shortDate(week * 7)} to {shortDate(week * 7 + 6)}
          {week === now && ' (this week)'}
        </Typography>
        <Typography sx={{ color: over ? 'error.main' : 'text.primary', fontWeight: over ? 600 : 400 }}>{words}</Typography>
      </Box>
      <Box aria-hidden sx={{ display: 'flex', height: 8, borderRadius: 1, overflow: 'hidden', bgcolor: 'primary.light', mt: 0.5 }}>
        <Box sx={{ width: `${(done / full) * 100}%`, bgcolor: over ? 'error.main' : 'primary.main' }} />
        <Box sx={{ width: `${(planned / full) * 100}%`, bgcolor: over ? 'error.light' : 'secondary.light' }} />
      </Box>
    </Box>
  );
}

export default function PlannerPage({ state, update, undo, choice, onChoose, selected, onSelect, reminders, setReminders }: {
  state: State;
  update: Update;
  undo?: () => void;
  choice: string | null;
  onChoose: (id: string | null) => void;
  selected: number;
  onSelect: (day: number) => void;
  reminders: Reminders;
  setReminders: (value: Reminders) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  // The chosen banner option is only previewed. It follows any change to the limits.
  const chosen = solutions(state).find((option) => option.id === choice);
  const shown = chosen ? chosen.next : state;
  const marked = chosen ? changedDays(state, shown) : [];
  const after = headline(shown);
  const { needed, unplaced } = judge(shown);
  const ahead = shown.sessions.filter((s) => s.status === 'planned' && s.day >= shown.today).map((s) => s.day);
  const nextDay = ahead.length ? Math.min(...ahead) : undefined;

  function select(day: number) {
    onSelect(day);
    // The editor sits under the calendar, so bring it into view.
    setTimeout(() => editor.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
        <Joined>
          <Section>
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                Weekly planner
              </Typography>
              <Typography>Select a day that is still ahead, then add or remove hours.</Typography>
            </Box>

            <Status state={state} chosen={chosen?.id} onChoose={onChoose} />

            {chosen && (
              <Alert severity="info" aria-live="polite">
                <AlertTitle>Preview, not saved yet: {chosen.title}</AlertTitle>
                After this: <b>{after.title}</b>. {after.text} Changed days have a blue dashed outline on the calendar.
                <Box sx={{ ...rowSx, gap: 2, mt: 2 }}>
                  <Button
                    variant="contained"

                    onClick={() => {
                      update(chosen.next);
                      onChoose(null);
                    }}
                  >
                    Confirm change
                  </Button>
                  <Button onClick={() => onChoose(null)}>Keep current plan</Button>
                </Box>
              </Alert>
            )}

          </Section>
          <Section>
            <Box component="section" aria-labelledby="load-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ ...rowSx, justifyContent: 'space-between', gap: 2 }}>
                <Typography variant="h6" component="h2" id="load-title">
                  Weekly workload
                </Typography>
                <Box sx={{ ...rowSx, gap: 1 }}>
                  <Typography>Weekly study goal</Typography>
                  <Counter
                    label="weekly study goal"
                    value={`${shown.hours} h`}
                    minusOff={!!chosen || state.hours <= 1}
                    plusOff={!!chosen || state.hours >= MAX_WEEKLY}
                    onMinus={() => update({ ...state, hours: state.hours - 1 })}
                    onPlus={() => update({ ...state, hours: state.hours + 1 })}
                  />
                </Box>
              </Box>
              {Array.from({ length: shown.weeks }, (_, week) => (
                <WeekLoad key={week} state={shown} week={week} />
              ))}
            </Box>
          </Section>
          <Section>
            <Box component="section" aria-labelledby="calendar-title">
              <Typography variant="h6" component="h2" id="calendar-title" gutterBottom>
                Your weeks
              </Typography>
              <Calendar state={shown} selected={chosen ? -1 : selected} onSelect={select} marked={marked} />
            </Box>
          </Section>
          <Section>
            <Box ref={editor}>
              {chosen ? <Typography>Confirm or drop the preview to edit single days.</Typography> : <DayEditor state={state} day={selected} update={update} />}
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
                  <TopField select label="When" value={reminders.when} onChange={(e) => setReminders({ ...reminders, when: e.target.value })}>
                    {REMINDER_TIMES.map((time) => (
                      <MenuItem key={time} value={time}>
                        {time}
                      </MenuItem>
                    ))}
                  </TopField>
                </Box>
              )}
              {reminders.on && nextDay !== undefined && (
                <Typography sx={{ mt: 1 }}>
                  Next reminder: {reminders.when === REMINDER_TIMES[0] ? `${dayLabel(nextDay)}, in the morning` : `${dayLabel(nextDay - 1)}, in the evening`}.
                </Typography>
              )}
            </Box>
          </Section>
          <Section>
            {/* The undo action sits at the end of the main column, with the other changes. */}
            <Box>
              <Button color="secondary" variant="outlined" size="large" startIcon={<UndoIcon />} disabled={!undo || !!chosen} onClick={undo}>
                Undo last change
              </Button>
            </Box>
          </Section>
        </Joined>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={sidePanel}>
          <Box component="section" aria-labelledby="term-title">
            <Typography variant="h6" component="h2" id="term-title" gutterBottom>
              Term
            </Typography>
            <TermBar state={shown} />
          </Box>

          <Box component="section" aria-labelledby="time-split-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="time-split-title">
              Study time left
            </Typography>
            <Line label="Estimated by the courses" value={`${needed} h`} />
            <Line label="Scheduled on a day" value={`${needed - unplaced} h`} />
            <Line label="No day yet" value={`${unplaced} h`} />
            {COURSE_IDS.filter((course) => toPlace(shown, course) > 0).map((course) => (
              <Line key={course} label={<CourseName course={course} />} value={`${toPlace(shown, course)} h`} />
            ))}
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
}
