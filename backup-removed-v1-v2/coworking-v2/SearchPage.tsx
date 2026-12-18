import CheckIcon from '@mui/icons-material/Check';
import RemoveIcon from '@mui/icons-material/Remove';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { CALL_LENGTHS, CALL_STARTS, checkCall, usd, freeTimes, lengthLabel, monitorText, range, recommended, spaces } from './data';
import type { PlanId, Space, SpaceId, Taken } from './data';
import Timeline from './Timeline';
import { mainPaper } from '../_v2/withV2Rules';

const planFor: Record<SpaceId, PlanId> = { desk: 'desk', booth: 'booth', room: 'room' };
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

type Props = { length: number; taken: Taken[]; onLength: (minutes: number) => void; onPlan: (id: PlanId) => void };

// Frame 1: the spaces side by side as cards with a picture, then the day as bars.
function SearchPage({ length, taken, onLength, onPlan }: Props) {
  const best = recommended(length, taken);
  // Cards run from the space with the most features to the one with the fewest. A tie goes to the cheaper space.
  const features = (s: Space) =>
    1 + Number(s.quiet) + Number(s.monitor) + CALL_STARTS.filter((_, i) => checkCall(s.id, i, length, taken).state === 'ok').length;
  const cards = [...spaces].sort((a, b) => features(b) - features(a) || a.price - b.price);

  // What the space has comes first. What it lacks is listed after, in the same order.
  const factsOf = (s: Space) =>
    [
      { good: s.quiet, text: s.noise },
      { good: s.monitor, text: monitorText(s) },
      { good: true, text: 'Wi-Fi included' },
      { good: freeTimes(s.id, taken).length > 0, text: `Free ${hoursText(s, taken)}` },
    ].sort((a, b) => Number(b.good) - Number(a.good));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {/* Only the warning stays, for the case when nothing works. */}
      {!best && (
        <Alert severity="warning">No arrangement covers both calls with calls of this length. Try a shorter call length above.</Alert>
      )}

      <Box component="section" aria-label="The three spaces side by side">
        <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={3} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
          {cards.map((s) => {
            const free = freeTimes(s.id, taken).length > 0;
            const isBest = best?.id === s.id;
            return (
              <Grid key={s.id} size={{ xs: 4, sm: 8, md: 4 }}>
              <Card component="section" aria-label={s.name} sx={{ height: '100%', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr' }, gridTemplateRows: { xs: 'auto 1fr', sm: '1fr', md: 'auto 1fr' }, bgcolor: 'background.paper', borderRadius: 2, outline: isBest ? '2px solid' : 'none', outlineColor: 'primary.main' }}>
                <CardMedia
                  component="img"
                  image={`${import.meta.env.BASE_URL}coworking-pics/${photos[s.id]}`}
                  alt={`${s.name} at Harbour Street Hub`}
                  sx={{ width: '100%', height: { xs: 'auto', sm: '100%', md: 'auto' }, minHeight: 0, aspectRatio: { xs: '4 / 3', sm: 'auto', md: '4 / 3' }, objectFit: 'cover' }}
                />
                <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Typography variant="h6" component="h3">
                      {s.name}
                    </Typography>
                    {isBest && <Chip size="small" label="Best fit" />}
                  </Box>
                  <Typography variant="h4" component="p">
                    {usd(s.price)}
                    <Typography component="span" sx={{ color: 'text.secondary' }}>
                      {' '}
                      / {s.unit}
                    </Typography>
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {s.about}
                  </Typography>
                  <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {factsOf(s).map((fact) => (
                      <Fact key={fact.text} {...fact} />
                    ))}
                  </Box>
                  {/* The button sits at the bottom, so the three buttons line up whatever the length of each card. */}
                  <Button color="primary" variant={isBest ? 'contained' : 'outlined'} fullWidth sx={{ mt: 'auto' }} disabled={!free} onClick={() => onPlan(planFor[s.id])}>
                    {free ? `Plan with ${s.name.toLowerCase()}` : 'Just booked'}
                  </Button>
                </Box>
              </Card>
              </Grid>
            );
          })}
        </Grid>
        <Typography variant="caption" component="p" sx={{ mt: 2 }}>
          Nothing is booked yet. On the next step you can combine spaces and see the total.
        </Typography>
      </Box>

      {/* The cards sit on the page background. Only the day chart stays on the white paper. */}
      <Box component="section" aria-labelledby="free-title" sx={{ ...mainPaper, alignSelf: 'stretch', gap: 3 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 3 }}>
          <Typography variant="h4" component="h2" id="free-title" sx={{ fontWeight: 300 }}>
            When is each space free?
          </Typography>
          <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <ToggleButtonGroup exclusive aria-labelledby="length-label" sx={{ width: { xs: '100%', sm: 336 } }} value={length} onChange={(_, value: number | null) => value && onLength(value)}>
              {CALL_LENGTHS.map((m) => (
                <ToggleButton key={m} value={m} sx={{ flex: 1 }}>
                  {lengthLabel(m)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <FormLabel id="length-label" sx={{ display: 'block', mt: 0.75, typography: 'caption', textAlign: 'center' }}>
              Each call lasts
            </FormLabel>
          </Box>
        </Box>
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
    </Box>
  );
}

export default SearchPage;
