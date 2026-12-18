import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import EventIcon from '@mui/icons-material/Event';
import PlaceIcon from '@mui/icons-material/Place';
import RemoveIcon from '@mui/icons-material/Remove';
import VideocamIcon from '@mui/icons-material/Videocam';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import {
  CALL_LENGTHS, CALL_STARTS, DATE, VENUE, buildPlan, callProblem, canAdd, checkCall, freeTimes, lengthLabel, monitorText, planOf, range, recommended, spaces, time, usd,
} from './data';
import type { PlanId, Space, SpaceId, Taken } from './data';
import Timeline from './Timeline';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';

// The pictures live in the folder public/coworking-pics.
const photos: Record<SpaceId, string> = { desk: 'open.jpg', booth: 'private.jpg', room: 'meeting.jpg' };

const hoursText = (s: Space, taken: Taken[]) => freeTimes(s.id, taken).map(range).join(' and ') || 'Just booked';

// One line of a card: a tick when the space has the feature, a dash (and lighter words) when it does not.
function Fact({ good, text }: { good: boolean; text: string }) {
  const Icon = good ? CheckIcon : RemoveIcon;
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
      <Icon fontSize="small" color={good ? 'primary' : 'disabled'} titleAccess={good ? 'Yes' : 'No'} />
      <Typography variant="body2" sx={{ color: good ? 'text.primary' : 'text.secondary' }}>
        {text}
      </Typography>
    </Box>
  );
}

type Props = {
  length: number;
  taken: Taken[];
  picked: SpaceId[];
  onLength: (minutes: number) => void;
  onToggle: (id: SpaceId) => void;
  onUse: (id: PlanId) => void;
  onContinue: () => void;
};

// Frame 1: your search, the spaces as rows you can add to a plan, the plan so far, then the day as bars.
function SearchPage({ length, taken, picked, onLength, onToggle, onUse, onContinue }: Props) {
  const best = recommended(length, taken);
  const planId = planOf(picked);
  const plan = planId ? buildPlan(planId, length, taken) : null;
  // Rows run from the space with the most features to the one with the fewest. A tie goes to the cheaper space.
  const features = (s: Space) =>
    1 + Number(s.quiet) + Number(s.monitor) + CALL_STARTS.filter((_, i) => checkCall(s.id, i, length, taken).state === 'ok').length;
  const rows = [...spaces].sort((a, b) => features(b) - features(a) || a.price - b.price);

  // What the space has comes first. What it lacks is listed after, in the same order.
  const factsOf = (s: Space) =>
    [
      { good: s.quiet, text: s.noise },
      { good: s.monitor, text: monitorText(s) },
      { good: true, text: 'Wi-Fi included' },
      { good: freeTimes(s.id, taken).length > 0, text: `Free ${hoursText(s, taken)}` },
    ].sort((a, b) => Number(b.good) - Number(a.good));

  const problems = plan ? plan.calls.map(callProblem).filter(Boolean) : [];

  return (
    <Box>
      {/* What you are searching for, with the one setting that changes the results. */}
      <Box component="section" aria-label="Your search" sx={{ ...mainPaper, alignSelf: 'stretch', flexDirection: { xs: 'column', md: 'row' }, alignItems: { md: 'center' }, justifyContent: 'space-between', gap: 3, py: { xs: 2.5, md: 3 }, mb: { xs: 4, lg: 6 } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EventIcon color="primary" />
            <Typography variant="subtitle1" component="p">
              {DATE}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PlaceIcon color="primary" />
            <Typography>{VENUE}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <VideocamIcon color="primary" />
            <Typography>Video calls at {CALL_STARTS.map(time).join(' and ')}, quiet needed</Typography>
          </Box>
        </Box>
        <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
          <FormLabel id="length-label" sx={{ display: 'block', mb: 0.75, typography: 'body2' }}>
            Each call lasts
          </FormLabel>
          <ToggleButtonGroup exclusive aria-labelledby="length-label" sx={{ width: { xs: '100%', md: 336 } }} value={length} onChange={(_, value: number | null) => value && onLength(value)}>
            {CALL_LENGTHS.map((m) => (
              <ToggleButton key={m} value={m} sx={{ flex: 1 }}>
                {lengthLabel(m)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      </Box>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
          {/* Only the warning stays, for the case when nothing works. */}
          {!best && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              No arrangement covers both calls with calls of this length. Try a shorter call length above.
            </Alert>
          )}

          <Box component="section" aria-label="The three spaces" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {rows.map((s) => {
              const free = freeTimes(s.id, taken).length > 0;
              const selected = picked.includes(s.id);
              const allowed = canAdd(picked, s.id);
              return (
                <Card
                  key={s.id}
                  component="section"
                  aria-label={s.name}
                  sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, bgcolor: 'background.paper', borderRadius: 2, outline: selected ? '2px solid' : 'none', outlineColor: 'primary.main' }}
                >
                  <CardMedia
                    component="img"
                    image={`${import.meta.env.BASE_URL}coworking-pics/${photos[s.id]}`}
                    alt={`${s.name} at Harbour Street Hub`}
                    sx={{ width: { sm: 240 }, flexShrink: 0, aspectRatio: { xs: '16 / 9', sm: 'auto' }, objectFit: 'cover' }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="h6" component="h3">
                          {s.name}
                        </Typography>
                        {best && best.lines.some((l) => l.space === s.id) && best.lines.length === 1 && <Chip size="small" label="Best fit" />}
                      </Box>
                      <Typography variant="h5" component="p" sx={{ flexShrink: 0 }}>
                        {usd(s.price)}
                        <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                          {' '}
                          / {s.unit}
                        </Typography>
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {s.about}
                    </Typography>
                    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
                      {factsOf(s).map((fact) => (
                        <Fact key={fact.text} {...fact} />
                      ))}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 'auto' }}>
                      <Button
                        color="primary"
                        variant={selected ? 'contained' : 'outlined'}
                        startIcon={selected ? <CheckIcon /> : <AddIcon />}
                        aria-pressed={selected}
                        disabled={!free || !allowed}
                        onClick={() => onToggle(s.id)}
                      >
                        {!free ? 'Just booked' : selected ? 'Added to plan' : 'Add to plan'}
                      </Button>
                      {free && !allowed && <Typography variant="caption">You already have a quiet space for the calls.</Typography>}
                    </Box>
                  </Box>
                </Card>
              );
            })}
          </Box>

          {/* The main button of the page. It stays in view at the bottom while you compare, and stays small on a phone. */}
          <Box
            component="section"
            aria-label="Continue"
            sx={{ position: 'sticky', bottom: { xs: 8, md: 16 }, zIndex: 2, mt: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, bgcolor: 'background.paper', borderRadius: 2, px: { xs: 1.5, md: 2.5 }, py: { xs: 1, md: 2 }, boxShadow: 4 }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" component="p" noWrap>
                {plan ? plan.title : 'No space added yet'}
              </Typography>
              <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
                {plan ? `${usd(plan.total)} in total` : 'Add a space to continue'}
              </Typography>
            </Box>
            <Button variant="contained" size="large" disabled={!plan} onClick={onContinue} sx={{ minHeight: { xs: 40, md: 48 } }}>
              Review
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, whiteSpace: 'pre' }}> booking</Box>
            </Button>
          </Box>
          {/* The cards and the plan are the focus. Only the day chart sits on a white paper. */}
          <Box component="section" aria-labelledby="free-title" sx={{ ...mainPaper, alignSelf: 'stretch', gap: 3, mt: { xs: 5, lg: 8 } }}>
            <Typography variant="h5" component="h2" id="free-title">
              When is each space free?
            </Typography>
            <Timeline
              length={length}
              rows={spaces.map((s) => ({
                key: s.id,
                label: <Typography>{s.name}</Typography>,
                description: `${s.name}: ${hoursText(s, taken)}`,
                blocks: freeTimes(s.id, taken).map((times) => ({ times, color: s.color, text: '' })),
              }))}
            />
            <Typography variant="caption" component="p">
              Coloured bars can be booked, striped time cannot. Dashed boxes are your video calls.
            </Typography>
          </Box>
        </Grid>

        {/* The narrow column only reports. It has no buttons, except a shortcut to our pick. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box component="section" aria-label="Your plan" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Typography variant="h6" component="h2">
              Your plan
            </Typography>
            {plan ? (
              <>
                {plan.lines.map((line) => (
                  <Box key={line.label} sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
                    <Box>
                      <Typography>{line.label}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {line.hours}
                      </Typography>
                    </Box>
                    <Typography>{usd(line.price)}</Typography>
                  </Box>
                ))}
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Typography variant="h5" component="p">
                    Total
                  </Typography>
                  <Typography variant="h5" component="p" sx={{ color: 'primary.main' }}>
                    {usd(plan.total)}
                  </Typography>
                </Box>
                <Divider />
                <Typography variant="subtitle1" component="h3">
                  Your two calls
                </Typography>
                {plan.calls.map((c) => (
                  <Box key={c.number} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    {c.state === 'ok' ? <CheckIcon fontSize="small" color="primary" titleAccess="Works" /> : <WarningAmberIcon fontSize="small" color="warning" titleAccess="Problem" />}
                    <Typography variant="body2">{c.state === 'ok' ? `Call ${c.number} · ${range(c.times)} · quiet space` : callProblem(c)}</Typography>
                  </Box>
                ))}
                {plan.gap && (
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <WarningAmberIcon fontSize="small" color="warning" titleAccess="Problem" />
                    <Typography variant="body2">No seat from {range(plan.gap.times)}.</Typography>
                  </Box>
                )}
                {problems.length === 0 && !plan.gap && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{plan.short}</Typography>}
              </>
            ) : (
              <>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Your total and a check of both calls appear here as soon as you add a space.
                </Typography>
                {best && (
                  <>
                    <Divider />
                    <Typography variant="subtitle1" component="h3">
                      Our pick
                    </Typography>
                    <Typography variant="body2">{best.title} · {usd(best.total)}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {best.short}
                    </Typography>
                    <Button variant="outlined" onClick={() => onUse(best.id)} sx={{ alignSelf: 'flex-start' }}>
                      Use this
                    </Button>
                  </>
                )}
              </>
            )}
            <Typography variant="caption">Desk and booth prices are per day, the room price is per 2-hour slot. Tax included, no booking fee.</Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default SearchPage;
