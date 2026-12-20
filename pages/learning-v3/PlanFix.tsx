import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { autofill } from './autofill';
import { judge, lastDay, shortDate, type State } from './data';

type Fix = { label: string; detail: string; next: State };

// Ways to get every hour back on the calendar. The first one is the one to press.
function fixes(state: State, rules: string[]): Fix[] {
  const fill = (change: Partial<State>, using: string[]) => {
    const result = autofill({ ...state, ...change }, using);
    return result.unplaced === 0 ? result.next : null;
  };
  const end = shortDate(lastDay(state.weeks));

  const same = fill({}, rules);
  if (same) return [{ label: 'Fix it for me', detail: `Moves the hours to free days. Still ${state.hours} h a week, done by ${end}.`, next: same }];

  // If the chosen study days leave too little room, use every day.
  for (const using of [rules, []]) {
    const list: Fix[] = [];
    const extra = using === rules ? '' : ' Uses all days of the week.';
    for (let hours = state.hours + 1; hours <= 15; hours++) {
      const next = fill({ hours }, using);
      if (!next) continue;
      list.push({ label: `Fix it: ${hours} h a week`, detail: `Study ${hours} h a week and still finish by ${end}.${extra}`, next });
      break;
    }
    for (let weeks = state.weeks + 1; weeks <= 12; weeks++) {
      const next = fill({ weeks }, using);
      if (!next) continue;
      const date = shortDate(lastDay(weeks));
      list.push({ label: `Finish by ${date}`, detail: `Keep ${state.hours} h a week and finish by ${date}.${extra}`, next });
      break;
    }
    if (list.length) return list;
  }
  return [];
}

// The warning when the plan no longer works, with the repair as a button.
export default function PlanFix({ state, onFix }: { state: State; onFix: (next: State) => void }) {
  const verdict = judge(state);
  const list = fixes(state, state.rules ?? []);
  const problem = verdict.unplaced > 0 ? `${verdict.unplaced} h have no study day` : 'Your calendar needs a fix';

  return (
    <Alert id="plan-alert" severity="warning" sx={{ alignSelf: 'stretch', scrollMarginTop: 16, '& .MuiAlert-message': { flex: 1 } }}>
      <AlertTitle>{problem}</AlertTitle>
      {list.length ? list.map((fix) => <div key={fix.label}>{fix.detail}</div>) : 'Lower the hours left by marking studied days, or make the term longer.'}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2 }}>
        {list.map((fix, i) => (
          <Button
            key={fix.label}
            variant={i ? 'outlined' : 'contained'}
            color={i ? 'secondary' : 'primary'}
            startIcon={i ? undefined : <AutoFixHighIcon />}
            onClick={() => onFix(fix.next)}
          >
            {fix.label}
          </Button>
        ))}
      </Box>
    </Alert>
  );
}
