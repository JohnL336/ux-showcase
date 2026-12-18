import { useRef, useState } from 'react';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import UndoIcon from '@mui/icons-material/Undo';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { autofill, RULES, toggleRule } from './autofill';
import Calendar from './Calendar';
import { headline, judge, lastDay, shortDate, weekOf, type State } from './data';
import DayEditor from './DayEditor';
import { rowSx } from './learningTheme';
import { Counter, type Update } from './parts';
import { changedDays, reorder, solutions } from './solutions';
import { Joined, Section } from './Joined';

export default function PlannerPage({ state, update, undo, onReset, choice, onChoose, selected, onSelect }: {
  state: State;
  update: Update;
  undo?: () => void;
  onReset: () => void;
  choice: string | null;
  onChoose: (id: string | null) => void;
  selected: number;
  onSelect: (day: number) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const rules = state.rules ?? [];
  // Hours the last automatic fill could not fit in before the end of term.
  const short = state.rules ? autofill(state, state.rules).unplaced : 0;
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

  // Flipping a switch fills the calendar again at once.
  function flip(id: string, on: boolean) {
    onChoose(null);
    update(autofill(state, toggleRule(rules, id, on)).next);
  }

  // Changing the term fills the calendar again, so no study day is ever left after the end.
  function setWeeks(weeks: number) {
    update(autofill({ ...state, weeks }, state.rules ?? []).next);
    if (selected > lastDay(weeks)) onSelect(lastDay(weeks));
  }

  function setHours(hours: number) {
    update(autofill({ ...state, hours }, state.rules ?? []).next);
  }

  // A switch is greyed out when turning it on would leave more hours without a day.
  const unfit = RULES.filter((r) => !rules.includes(r.id) && autofill(state, toggleRule(rules, r.id, true)).unplaced > short).map((r) => r.id);

  function select(day: number) {
    onSelect(day);
    // The day's hours sit under the calendar, so bring them into view.
    setTimeout(() => editor.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }

  return (
        <Joined>
          <Section>
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                Planner
              </Typography>
              <Typography>Your calendar is filled automatically. Click any date to change it yourself.</Typography>
            </Box>

            {chosen && (
              <Alert severity="info" aria-live="polite">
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

            {/* Side by side. On a narrow phone they go underneath each other. */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', columnGap: 4, rowGap: 3 }}>
              <Box component="section" aria-labelledby="length-title" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
                <Typography variant="subtitle1" component="h2" id="length-title">
                  Learn term
                </Typography>
                <Counter
                  size="small"
                label="weeks in the term"
                  value={`${shown.weeks} wk`}
                  minusOff={!!chosen || state.weeks <= weekOf(state.today) + 1}
                  plusOff={!!chosen || state.weeks >= 12}
                  onMinus={() => setWeeks(state.weeks - 1)}
                  onPlus={() => setWeeks(state.weeks + 1)}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Term ends {shortDate(lastDay(shown.weeks))}
                </Typography>
              </Box>

              {/* The brief says 5 hours a week. Daniel can try other amounts. */}
              <Box component="section" aria-labelledby="weekly-title" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
                <Typography variant="subtitle1" component="h2" id="weekly-title">
                  Hours/week
                </Typography>
                <Counter
                  size="small"
                  label="hours a week"
                  value={`${shown.hours} h`}
                  minusOff={!!chosen || state.hours <= 1}
                  plusOff={!!chosen || state.hours >= 15}
                  onMinus={() => setHours(state.hours - 1)}
                  onPlus={() => setHours(state.hours + 1)}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Task sets 5 h
                </Typography>
              </Box>

              <Box component="section" aria-labelledby="order-title" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1, width: 224 }}>
                <Typography variant="subtitle1" component="h2" id="order-title">
                  Which learn first?
                </Typography>
                <ToggleButtonGroup exclusive size="small" color="primary" value={order} disabled={nothingToSwap || !!chosen} onChange={(_, first) => switchOrder(first)} aria-label="Which course comes first">
                  <ToggleButton value="excel" sx={{ whiteSpace: 'nowrap', width: 112, height: 40 }}>
                    Excel first
                  </ToggleButton>
                  <ToggleButton value="sql" sx={{ whiteSpace: 'nowrap', width: 112, height: 40 }}>
                    SQL first
                  </ToggleButton>
                </ToggleButtonGroup>
                <Typography variant="caption" aria-live="polite" sx={{ color: 'text.secondary' }}>
                  {nothingToSwap
                    ? 'Nothing to swap.'
                    : moved.length
                      ? `${moved.length} ${moved.length === 1 ? 'day' : 'days'} changed, outlined.`
                      : 'Days and hours stay the same.'}
                </Typography>
              </Box>
            </Box>
          </Section>
          <Section>
            {/* Green when every hour still to study has a day before the end of term. */}
            {!chosen && short === 0 && ['ready', 'finished'].includes(judge(state).kind) && (
              <Alert severity="success">On track: all your study hours fit before {shortDate(lastDay(state.weeks))}.</Alert>
            )}
            {short > 0 && <Alert severity="warning">These settings cannot fit {short} h before {shortDate(lastDay(state.weeks))}. Switch one off, add weekly hours, or make the term longer.</Alert>}
            {/* The calendar, with the automatic rules and the manual hours to its right. On smaller screens they go underneath. */}
            {/* The right part has a fixed width, so the calendar keeps its size whichever day is chosen. The space
                left of the calendar, between the two parts, and on the far right is the same. */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 248px' }, gap: { xs: 3, md: 4 } }}>
              <Box sx={{ minWidth: 0 }}>
                {/* No visible title. Screen readers still hear what this is. */}
                <Box component="section" aria-label="Your weeks">
                  <Calendar state={shown} selected={chosen ? -1 : selected} onSelect={select} marked={marked} />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3, md: 4 } }}>
                <Box component="section" aria-labelledby="how-title">
                  <Typography variant="subtitle1" component="h2" id="how-title" gutterBottom>
                    Fill my calendar
                  </Typography>
                  <FormGroup sx={{ gap: 0.5 }}>
                    {RULES.map((r) => (
                      <FormControlLabel
                        key={r.id}
                        control={<Switch size="small" checked={rules.includes(r.id)} disabled={!!chosen || unfit.includes(r.id)} onChange={(e) => flip(r.id, e.target.checked)} />}
                        label={r.label}
                        slotProps={{ typography: { variant: 'body2', sx: { ml: 1 } } }}
                      />
                    ))}
                  </FormGroup>
                  {unfit.length > 0 && (
                    <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 1 }}>
                      Greyed out: not all hours would fit.
                    </Typography>
                  )}
                </Box>
                <Box ref={editor} component="section" aria-labelledby="manual-title">
                  <Typography variant="subtitle1" component="h2" id="manual-title" gutterBottom>
                    {/* A passed day cannot be planned, only corrected, so the title says so. */}
                    {!chosen && selected < state.today ? `Study log, ${shortDate(selected)}` : 'Set manually'}
                  </Typography>
                  {chosen ? <Typography variant="body2">Confirm or drop the preview to edit single days.</Typography> : <DayEditor state={state} day={selected} update={update} />}
                </Box>
              </Box>
            </Box>
          </Section>
          <Section>
            {/* The undo and reset actions sit at the end, after the changes. */}
            <Box sx={{ ...rowSx, gap: 2 }}>
              <Button color="secondary" variant="outlined" size="large" startIcon={<UndoIcon />} disabled={!undo || !!chosen} onClick={undo}>
                Undo last change
              </Button>
              <Button color="secondary" size="large" startIcon={<RestartAltIcon />} onClick={onReset}>
                Reset all settings
              </Button>
            </Box>
          </Section>
        </Joined>
  );
}
