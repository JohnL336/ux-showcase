import CheckIcon from '@mui/icons-material/Check';
import FlagIcon from '@mui/icons-material/Flag';
import { alpha, type Theme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, lastDay, shortDate, weekOf, weekRegular, weekSum, weekUsed, type Session, type State } from './data';
import { courseColor, courseText } from './learningTheme';

const GRID = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr)) 56px' };

// Each course has its own colour. Studied hours are solid and planned hours are a light tint.
// Missed hours have the same shape in the error colours.
const look = (status: 'done' | 'planned', colour: string, onColour: string) =>
  status === 'done' ? { bgcolor: colour, color: onColour } : { bgcolor: alpha(colour, 0.22), color: 'text.primary' };

// The key under the calendar: small labels that look like what they explain.
const KEY = [
  { label: 'Studied', sx: { bgcolor: 'primary.main', color: 'primary.contrastText' } },
  { label: 'Planned', sx: { bgcolor: 'primary.light', color: 'text.primary' } },
  { label: 'Missed', sx: { bgcolor: (theme: Theme) => alpha(theme.palette.error.main, 0.12), color: 'error.dark' } },
  { label: 'Passed day', sx: { bgcolor: (theme: Theme) => alpha(theme.palette.primary.main, 0.045), borderColor: 'divider' } },
  { label: 'Day changed', sx: { borderStyle: 'dashed', borderColor: 'primary.main' } },
];

// A "session tag": the small coloured label in a day cell, one for each course studied that day.
function SessionTag({ session, tight }: { session: Session; tight: boolean }) {
  const { course, status, hours } = session;
  return (
    <Typography
      variant="caption"
      sx={{
        ...(status === 'missed'
          ? { bgcolor: (theme) => alpha(theme.palette.error.main, 0.12), color: 'error.dark' }
          : look(status, courseColor[course], courseText[course])),
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 0.25, lg: 0 },
        borderRadius: 0.5,
        px: 0.25,
        whiteSpace: 'nowrap',
        // Slimmer when a day has several, so the cell can stay square.
        ...(tight && { lineHeight: 1.4 }),
      }}
    >
      {status === 'done' && <CheckIcon aria-hidden sx={{ fontSize: 12 }} />}
      {COURSES[course].short} {hours} h
    </Typography>
  );
}

export default function Calendar({ state, selected, onSelect, marked = [] }: {
  state: State;
  selected: number;
  onSelect: (day: number) => void;
  marked?: number[]; // days a suggestion would change
}) {
  const goal = lastDay(state.weeks);

  return (
    <Box>
      {/* On a phone the calendar scrolls sideways instead of squeezing. */}
      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: 600 }}>
          <Box sx={GRID}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Total'].map((name) => (
              <Typography key={name} variant="caption" sx={{ textAlign: 'left', pb: 1, pl: '6px', ...(name === 'Total' && { pl: 1, borderLeft: 1, borderColor: 'divider' }) }}>
                {name}
              </Typography>
            ))}
          </Box>
          {Array.from({ length: state.weeks }, (_, week) => {
            // From this week on, missed hours count towards the limit. Past weeks show what was studied.
            const used = weekUsed(state, week) + (week >= weekOf(state.today) ? weekSum(state, week, 'missed') : 0);
            const over = week >= weekOf(state.today) && weekRegular(state, week) > state.hours;
            return (
              <Box key={week} sx={{ ...GRID, borderTop: 1, borderColor: 'divider' }}>
                {Array.from({ length: 7 }, (_, i) => {
                  const day = week * 7 + i;
                  const past = day < state.today;
                  const today = day === state.today;
                  const list = COURSE_IDS.flatMap((course) => state.sessions.filter((s) => s.day === day && s.course === course));
                  const label = `${dayLabel(day)}${today ? ', today' : past ? ', passed' : ''}${day === goal ? ', end of term' : ''}: ${
                    list.map((s) => `${COURSES[s.course].name} ${s.hours} h ${s.status === 'done' ? 'studied' : s.status}`).join(', ') || 'nothing'
                  }`;
                  return (
                    <ButtonBase
                      key={day}
                      onClick={() => onSelect(day)}
                      aria-label={label}
                      aria-pressed={day === selected}
                      sx={{
                        aspectRatio: '1 / 1',
                        // If one day ever needs more room, its whole week grows with it.
                        alignSelf: 'stretch',
                        width: '100%',
                        fontFamily: 'inherit',
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'stretch',
                        justifyContent: 'flex-start',
                        gap: 0.25,
                        p: 0.5,
                        borderRadius: 0,
                        // Weeks are separated by lines and passed days are tinted. Only the selected
                        // day, and days a change would move, have an outline.
                        bgcolor: list.some((s) => s.status === 'missed')
                          ? (theme) => alpha(theme.palette.error.main, 0.08)
                          : day === goal ? (theme) => alpha(theme.palette.primary.main, 0.16)
                          : past ? (theme) => alpha(theme.palette.primary.main, 0.045) : 'transparent',
                        border: '2px solid',
                        borderColor: marked.includes(day) || day === selected ? 'primary.main' : 'transparent',
                        borderStyle: marked.includes(day) ? 'dashed' : 'solid',
                      }}
                    >
                      <Typography variant="caption" sx={{ textAlign: 'left', fontWeight: today ? 700 : 400, color: today ? 'primary.main' : 'text.secondary' }}>
                        {today ? 'Today' : i === 0 ? shortDate(day) : shortDate(day).split(' ')[0]}
                      </Typography>
                      {/* The tags sit in the middle of the cell. The space underneath matches the date on top. */}
                      <Box sx={{ flex: '1 0 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 0.25 }}>
                        {list.map((s) => (
                          <SessionTag key={`${s.course}-${s.status}`} session={s} tight={list.length > 1} />
                        ))}
                      </Box>
                      {day !== goal && list.length < 2 && <Box sx={{ flex: '0 1 18px' }} />}
                      {day === goal && (
                        // The last day of term: a tinted cell with a solid label and a flag.
                        <Typography
                          variant="caption"
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.25, px: 0.5, borderRadius: 0.5, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700 }}
                        >
                          <FlagIcon aria-hidden sx={{ fontSize: 14 }} />
                          End
                        </Typography>
                      )}
                    </ButtonBase>
                  );
                })}
                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'left', pl: 1, borderLeft: 1, borderColor: 'divider', color: over ? 'error.main' : 'inherit' }}>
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
      <Box component="ul" aria-label="Calendar key" sx={{ mt: 2, mb: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 1 }}>
        {KEY.map(({ label, sx }) => (
          <Box key={label} component="li">
            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.25, borderRadius: 0.5, border: '2px solid transparent', px: 0.75, ...sx }}>
              {label === 'Studied' && <CheckIcon aria-hidden sx={{ fontSize: 14 }} />}
              {label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
