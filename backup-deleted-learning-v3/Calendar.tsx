import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, lastDay, shortDate, weekOf, weekRegular, weekUsed, type State } from './data';
import { courseColor, courseText } from './learningTheme';

const GRID = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr)) 48px', gap: 0.5 };

// Each course has its own colour. Studied hours are filled, planned hours are outlined,
// missed hours are crossed out in red.
const look = (status: 'done' | 'planned' | 'missed', colour: string, onColour: string) =>
  status === 'done'
    ? { bgcolor: colour, color: onColour }
    : status === 'planned'
      ? { border: 2, borderColor: colour, color: 'text.primary' }
      : { color: 'error.main', textDecoration: 'line-through' };

export default function Calendar({ state, selected, onSelect, marked = [] }: {
  state: State;
  selected: number;
  onSelect: (day: number) => void;
  marked?: number[]; // days a suggestion would change
}) {
  const goal = lastDay(state.weeks);
  const count = Math.max(state.weeks, ...state.sessions.map((s) => weekOf(s.day) + 1));

  return (
    <Box>
      {/* On a phone the calendar scrolls sideways instead of squeezing. */}
      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: 600 }}>
          <Box sx={GRID}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Week'].map((name) => (
              <Typography key={name} variant="caption" sx={{ textAlign: 'center' }}>
                {name}
              </Typography>
            ))}
          </Box>
          {Array.from({ length: count }, (_, week) => {
            const used = weekUsed(state, week);
            const over = week >= weekOf(state.today) && weekRegular(state, week) > state.hours;
            return (
              <Box key={week} sx={{ ...GRID, mt: 0.5 }}>
                {Array.from({ length: 7 }, (_, i) => {
                  const day = week * 7 + i;
                  const past = day < state.today;
                  const today = day === state.today;
                  const list = COURSE_IDS.flatMap((course) => state.sessions.filter((s) => s.day === day && s.course === course));
                  const label = `${dayLabel(day)}${today ? ', today' : past ? ', passed' : ''}: ${
                    list.map((s) => `${COURSES[s.course].name} ${s.hours} h ${s.status === 'done' ? 'studied' : s.status}`).join(', ') || 'nothing'
                  }`;
                  return (
                    <ButtonBase
                      key={day}
                      onClick={() => onSelect(day)}
                      aria-label={label}
                      aria-pressed={day === selected}
                      sx={{
                        minHeight: 76,
                        fontFamily: 'inherit',
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'stretch',
                        justifyContent: 'flex-start',
                        gap: 0.5,
                        p: 0.5,
                        borderRadius: 1,
                        bgcolor: past ? 'background.default' : 'background.paper',
                        border: marked.includes(day) ? '2px solid' : day === selected ? '2px solid' : '1px solid',
                        borderColor: marked.includes(day) ? 'info.main' : day === selected ? 'primary.main' : 'divider',
                        borderStyle: marked.includes(day) || (day > goal && day !== selected) ? 'dashed' : 'solid',
                      }}
                    >
                      <Typography variant="caption" sx={{ textAlign: 'left', fontWeight: today ? 700 : 400, color: today ? 'primary.main' : 'text.secondary' }}>
                        {today ? 'Today' : i === 0 ? shortDate(day) : shortDate(day).split(' ')[0]}
                      </Typography>
                      {list.map((s) => (
                        <Typography key={`${s.course}-${s.status}`} variant="caption" sx={{ ...look(s.status, courseColor[s.course], courseText[s.course]), borderRadius: 0.5, px: 0.5, textAlign: 'left', whiteSpace: 'nowrap' }}>
                          {s.status === 'done' ? '✓ ' : ''}
                          {COURSES[s.course].short} {s.hours} h{s.extra ? ' +' : ''}
                        </Typography>
                      ))}
                      {day === goal && (
                        <Typography variant="caption" sx={{ fontWeight: 700, mt: 'auto', textAlign: 'left' }}>
                          End
                        </Typography>
                      )}
                    </ButtonBase>
                  );
                })}
                <Box sx={{ alignSelf: 'center', textAlign: 'center', color: over ? 'error.main' : 'inherit' }}>
                  <Typography variant="subtitle2" component="p">
                    {used} h
                  </Typography>
                  <Typography variant="caption" component="p">
                    {week < weekOf(state.today) ? 'done' : `of ${state.hours}`}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Typography variant="caption" component="p" sx={{ mt: 1 }}>
        Filled = studied · outlined = planned · crossed out = missed · tinted day = has passed · dashed day = after the finish date · + = one-off extra time
      </Typography>
    </Box>
  );
}
