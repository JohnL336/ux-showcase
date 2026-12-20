import { useState } from 'react';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import UndoIcon from '@mui/icons-material/Undo';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import reveal from '../_v2/reveal';
import { mainPaper } from '../_v2/withV2Rules';
import { autofill, setRule } from './autofill';
import Block from './Block';
import Calendar from './Calendar';
import CourseRoadmap from './CourseRoadmap';
import { dayLabel, headline, judge, lastDay, shortDate, weekOf, type State } from './data';
import DayEditor from './DayEditor';
import { rowSx } from './learningTheme';
import type { Update } from './parts';
import PlanFix from './PlanFix';
import PlanSettings from './PlanSettings';
import { changedDays, reorder, solutions } from './solutions';
import TodayCard from './TodayCard';

export default function PlannerPage({ state, update, undo, onReset, choice, onChoose, selected, onSelect, onProgress, onLog }: {
  onProgress: () => void;
  onLog: (status: 'done' | 'missed') => void;
  state: State;
  update: Update;
  undo?: () => void;
  onReset: () => void;
  choice: string | null;
  onChoose: (id: string | null) => void;
  selected: number;
  onSelect: (day: number) => void;
}) {
  const rules = state.rules ?? [];
  // Whether every hour still to study has a good day before the end of term.
  const fine = ['ready', 'finished'].includes(judge(state).kind);
  // The chosen banner option is only previewed. It follows any change to the limits.
  const chosen = solutions(state).find((option) => option.id === choice);
  const shown = chosen ? chosen.next : state;
  // Days moved by the last order switch stay marked until something else changes.
  const [switched, setSwitched] = useState<{ state: State; days: number[] } | null>(null);
  const moved = switched?.state === state ? switched.days : [];
  const marked = chosen ? changedDays(state, shown) : moved;
  const matches = (first: 'excel' | 'sql') => changedDays(state, reorder(state, first)).length === 0;
  const excelFirst = matches('excel');
  const sqlFirst = matches('sql');
  const nothingToSwap = excelFirst && sqlFirst;
  const order = nothingToSwap ? null : excelFirst ? 'excel' : sqlFirst ? 'sql' : null;
  const after = headline(shown);

  function switchOrder(first: 'excel' | 'sql' | null) {
    if (!first) return;
    const next = reorder(state, first);
    setSwitched({ state: next, days: changedDays(state, next) });
    update(next);
  }

  // Changing a choice fills the calendar again at once.
  function setChoiceRule(id: string, on: boolean) {
    onChoose(null);
    update(autofill(state, setRule(rules, id, on)).next);
  }

  // Changing the term fills the calendar again, so no study day is ever left after the end.
  function setWeeks(weeks: number) {
    update(autofill({ ...state, weeks }, rules).next);
    if (selected > lastDay(weeks)) onSelect(lastDay(weeks));
  }

  function setHours(hours: number) {
    update(autofill({ ...state, hours }, rules).next);
  }

  function select(day: number) {
    onSelect(day);
    // The day's hours sit under the calendar, so bring them into view.
    reveal('day-editor');
  }

  // On a phone the white background of the left column reaches both edges of the screen.
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 2, sm: 4 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }} sx={{ mx: { xs: -2, sm: 0 }, mt: { xs: -4, sm: 0 }, width: { xs: 'calc(100% + 32px)', sm: '100%' } }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 3, borderRadius: { xs: 0, sm: 2 }, p: { xs: 2, sm: 2.5, md: 4 } }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Planner
          </Typography>
          <Typography>Your calendar fills itself. Tap any day to change it.</Typography>
        </Box>

        {chosen && (
          <Alert severity="info" aria-live="polite" sx={{ alignSelf: 'stretch' }}>
            <AlertTitle>Preview, not saved yet: {chosen.title}</AlertTitle>
            After this: <b>{after.title}</b>. {after.text} Changed days have a dashed outline on the calendar.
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

        {/* Green when the plan works. Otherwise a warning with the repair as a button. */}
        {!chosen && fine && (
          <Alert severity="success" sx={{ alignSelf: 'stretch' }}>On track: all your study hours fit before {shortDate(lastDay(state.weeks))}.</Alert>
        )}
        {!chosen && !fine && (
          <PlanFix
            state={state}
            onFix={(next) => {
              update(next);
              reveal('today');
            }}
          />
        )}

        <TodayCard
          state={state}
          onLog={(status) => {
            onLog(status);
            // A missed day can bring up the warning above, so show it.
            if (status === 'missed') reveal('plan-alert');
          }}
          off={!!chosen}
        />

        <Block title="Calendar">
          <Calendar state={shown} selected={chosen ? -1 : selected} onSelect={select} marked={marked} />
        </Block>

        <Block id="day-editor" title={!chosen && selected < state.today ? `Study log · ${dayLabel(selected)}` : `Edit · ${dayLabel(selected)}`}>
          {chosen ? <Typography variant="body2">Confirm or drop the preview to edit single days.</Typography> : <DayEditor state={state} day={selected} update={update} />}
        </Block>

        <CourseRoadmap state={shown} />

      </Grid>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }} sx={{ px: { xs: 2, sm: 0 } }}>
        <PlanSettings
          rules={rules}
          onRule={setChoiceRule}
          weeks={shown.weeks}
          hours={shown.hours}
          ends={shortDate(lastDay(shown.weeks))}
          weeksMin={weekOf(state.today) + 1}
          onWeeks={setWeeks}
          onHours={setHours}
          order={order}
          orderOff={nothingToSwap || !!chosen}
          orderNote={nothingToSwap ? 'Nothing to swap.' : moved.length ? `${moved.length} ${moved.length === 1 ? 'day' : 'days'} changed, outlined.` : 'Days and hours stay the same.'}
          onOrder={switchOrder}
          off={!!chosen}
        />
      </Grid>
      {/* Last, so that on a phone they come after the settings they undo. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ display: 'flex', flexDirection: 'column', gap: 2, px: { xs: 2, sm: 0 } }}>
        <Button variant="contained" size="large" fullWidth disabled={!!chosen} onClick={onProgress}>
          See progress
        </Button>
        {/* The undo and reset actions sit at the end, after the changes. */}
        <Box sx={{ ...rowSx, gap: 2, alignSelf: 'stretch' }}>
          <Button color="secondary" variant="outlined" size="large" startIcon={<UndoIcon />} disabled={!undo || !!chosen} onClick={undo}>
            Undo last change
          </Button>
          <Button color="secondary" size="large" startIcon={<RestartAltIcon />} onClick={onReset}>
            Reset all settings
          </Button>
        </Box>
      </Grid>
    </Grid>
  );
}
