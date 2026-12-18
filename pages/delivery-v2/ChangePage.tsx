import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckIcon from '@mui/icons-material/Check';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { mainPaper } from '../_v2/withV2Rules';
import AddressFields from './AddressFields';
import MapDialog from './MapDialog';
import { POINTS, shipments } from './data';
import type { Draft, Item, Kind, Plan, Shipment } from './data';

type Props = {
  items: Item[];
  current: Plan | null;
  draft: Draft;
  gone: string[]; // choices that are no longer available
  onDraft: (draft: Draft) => void;
  onGone: (key: string) => void;
  onConfirm: (plan: Plan) => void;
  onBack: () => void;
  aside: ReactNode; // the narrow column on the right
};

// The order of the choices for each priority: soonest first, or home first.
// By time, "other address" is left out because the store has not given it a date.
const ORDERS = {
  time: ['split', 'together'],
  place: ['together', 'split', 'address'],
} as const;

const PLACES = { home: 'Home', pickup: 'Pickup point', other: 'Other address' };

// What one choice brings. By time, each date is a title; by place, each place is. The items are listed under it.
function Deliveries({ list, by }: { list: Shipment[]; by: keyof typeof ORDERS }) {
  return list.map((s, i) => (
    // The first title is taller than normal text, so it moves up to sit level with the radio button.
    <Box key={s.key} sx={{ mt: i ? 2 : '-4px' }}>
      <Typography variant="h6" component="p">
        {by === 'time' ? s.when : PLACES[s.place]}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {by === 'time' ? PLACES[s.place] : s.when}
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, mt: 0.5, p: 0 }}>
        {s.items.map((item) => (
          <Box component="li" key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.25 }}>
            <CheckIcon fontSize="small" color="primary" aria-hidden />
            <Typography variant="body1" component="span">
              {item.name}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  ));
}

// One choice in a list: a radio button and its details. Choices are separated by lines, not boxes.
function Choice({ value, off, children }: { value: string; off?: string; children: ReactNode }) {
  return (
    <FormControlLabel
      value={value}
      disabled={!!off}
      control={<Radio />}
      slotProps={{ typography: { component: 'div', sx: { flex: 1, minWidth: 0 } } }}
      sx={{ m: 0, p: 2, gap: 1, alignItems: 'flex-start', borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}
      label={
        // 9px puts a line of normal text level with the middle of the 42px radio button.
        <Box sx={{ pt: '9px' }}>
          {children}
          {off && <Typography variant="subtitle2">{off}</Typography>}
        </Box>
      }
    />
  );
}

// Frame 2: its own page to choose a new arrangement for the whole order. One column, top to bottom, the button at the end.
function ChangePage({ items, current, draft, gone, onDraft, onGone, onConfirm, onBack, aside }: Props) {
  const [demo, setDemo] = useState(false);
  const [mapPoint, setMapPoint] = useState<string | null>(null); // the pickup point shown on the map
  const [priority, setPriority] = useState<keyof typeof ORDERS>('time');
  const [lost, setLost] = useState(''); // the choice that just disappeared
  const [tried, setTried] = useState(false);
  const alert = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lost) alert.current?.scrollIntoView({ block: 'nearest' });
  }, [lost]);

  const extras = items.filter((i) => i.id !== 'laptop');
  const noPoints = POINTS.every((p) => gone.includes(p.id));
  const splitOff = noPoints ? 'No pickup points are available any more.' : '';
  // The choices follow the order: only accessories can go to a pickup point, so without any that choice is gone.
  const shown = ORDERS[priority].filter((key) => key !== 'split' || extras.length > 0);

  const { kind, point, address } = draft;
  const plan: Plan | null = kind === 'together' ? { kind } : kind === 'split' ? { kind, point } : kind === 'address' ? { kind, address } : null;
  const addressDone = Object.values(address).every((v) => v.trim());
  const ready = !!plan && (kind !== 'split' || !!point);
  function confirm() {
    if (!plan || !ready) return;
    setTried(true);
    if (kind === 'address' && !addressDone) return;
    if (demo) {
      // Prototype only: pretend the choice disappeared while Sophie was deciding.
      setDemo(false);
      setLost(kind === 'split' ? POINTS.find((p) => p.id === point)!.name : kind === 'together' ? 'Everything together on 14 December' : 'Changing the delivery address');
      onGone(kind === 'split' ? point : plan.kind);
      onDraft({ ...draft, kind: kind === 'split' ? 'split' : '', point: '' });
      return;
    }
    onConfirm(plan);
  }

  const choices = {
    together: (
      <Choice key="together" value="together" off={gone.includes('together') ? 'No longer available' : ''}>
        <Deliveries list={shipments({ kind: 'together' }, items)} by={priority} />
      </Choice>
    ),
    split: (
      <Choice key="split" value="split" off={splitOff}>
        <Deliveries list={shipments({ kind: 'split', point }, items)} by={priority} />
        <Chip size="small" color="primary" label="Pickup is free" sx={{ mt: 1 }} />
      </Choice>
    ),
    address: (
      <Choice key="address" value="address" off={gone.includes('address') ? 'No longer available' : ''}>
        <Deliveries list={shipments({ kind: 'address', address }, items)} by={priority} />
        <Chip size="small" color="primary" label="Free change" sx={{ mt: 1 }} />
      </Choice>
    ),
  };

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={2} columnSpacing={{ xs: 2, md: 4 }}>
      {/* The way back sits above the white section. */}
      <Grid size={{ xs: 4, sm: 8, md: 12 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
          Back without changes
        </Button>
      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 9 }} sx={{ ...mainPaper, gap: 3 }}>
        <Typography variant="h6" component="h2">
          Choose a new delivery arrangement
        </Typography>

        {lost && (
          <Alert ref={alert} severity="warning">
            <AlertTitle>{lost} is no longer available</AlertTitle>
            Your order has not changed. {current ? 'Your earlier plan is still in place.' : 'The current dates still apply, and you are away for them.'} Please choose again. Nothing has been picked for you.
          </Alert>
        )}

        <Box>
          <Typography variant="subtitle1" component="p" id="priority-title" gutterBottom>
            Priority by
          </Typography>
          <ToggleButtonGroup
            exclusive
            color="primary"
            aria-labelledby="priority-title"
            value={priority}
            // One of the two always stays selected.
            onChange={(_, next: keyof typeof ORDERS | null) => {
              if (!next) return;
              setPriority(next);
              // A choice that is no longer on screen must not stay selected.
              if (next === 'time' && kind === 'address') onDraft({ ...draft, kind: '' });
            }}
            sx={{ '& .MuiToggleButton-root': { width: 140 } }}
          >
            <ToggleButton value="time">Time</ToggleButton>
            <ToggleButton value="place">Place</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Side by side with upright lines between them. On phones there is no room, so they stack. */}
        <RadioGroup
          aria-label="Delivery arrangement"
          value={kind}
          onChange={(e) => {
            setLost('');
            onDraft({ ...draft, kind: e.target.value as Kind });
          }}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: `repeat(${shown.length}, minmax(0, 1fr))` },
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            // More room at the bottom, so it looks equal to the top, where the radio button adds its own space.
            '& > label': { pb: 3, borderBottom: { md: 0 } },
            '& > label + label': { borderLeft: { md: '1px solid' }, borderLeftColor: { md: 'divider' } },
          }}
        >
          {shown.map((key) => choices[key])}
        </RadioGroup>

        {kind === 'split' && (
          <Box component="section" aria-labelledby="point-title">
            <Typography variant="subtitle1" component="h3" id="point-title">
              Choose a pickup point
            </Typography>
            <RadioGroup
              aria-labelledby="point-title"
              value={point}
              onChange={(e) => {
                setLost('');
                onDraft({ ...draft, point: e.target.value });
              }}
              // The last row's own space plus the page gap would be too much, so take a little back.
              sx={{ mb: -1.5, flexWrap: 'nowrap' }}
            >
              {/* No box here, only the lines between the choices. The map button sits outside the radio label. */}
              {POINTS.map((p) => (
                <Box
                  key={p.id}
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    columnGap: 1,
                    borderBottom: 1,
                    borderColor: 'divider',
                    '&:last-of-type': { borderBottom: 0 },
                    // On a narrow screen the button moves under the name instead of squeezing it.
                    // 20px above the name and 20px below the address, so each row looks even.
                    '& > label': { px: 0, pt: '11px', pb: { xs: '4px', sm: '20px' }, borderBottom: 0, flex: '1 1 220px' },
                    // The radio circle lines up with the heading, and the button text with the right edge.
                    '& .MuiRadio-root': { ml: '-11px' },
                    '& > button': { mr: -1 },
                  }}
                >
                  <Choice value={p.id} off={gone.includes(p.id) ? 'No longer available' : ''}>
                    <Typography variant="body1">{p.name}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {p.address}
                    </Typography>
                  </Choice>
                  <Button startIcon={<PlaceOutlinedIcon />} onClick={() => setMapPoint(p.id)} aria-label={`See location on map: ${p.name}`} sx={{ ml: 'auto', mb: { xs: 1.5, sm: 0 } }}>
                    See location on map
                  </Button>
                </Box>
              ))}
            </RadioGroup>
            <MapDialog pointId={mapPoint} onClose={() => setMapPoint(null)} />
          </Box>
        )}

        {kind === 'address' && (
          <Box component="section" aria-labelledby="address-title">
            <Typography variant="h6" component="h3" id="address-title" sx={{ mb: 2 }}>
              New delivery address
            </Typography>
            <AddressFields address={address} tried={tried} onChange={(next) => onDraft({ ...draft, address: next })} />
          </Box>
        )}

        <FormControlLabel
          sx={{ mx: 0 }}
          control={<Switch checked={demo} onChange={(e) => setDemo(e.target.checked)} />}
          label="Prototype control: my choice becomes unavailable when I confirm"
          slotProps={{ typography: { variant: 'caption' } }}
        />

        <Divider />

        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'stretch', sm: 'flex-start' }, gap: 1 }}>
          <Button size="large" variant="contained" disabled={!ready} onClick={confirm}>
            Confirm new delivery plan
          </Button>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 3 }} sx={{ mt: { xs: 3, lg: 0 } }}>
        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>{aside}</Box>
      </Grid>
    </Grid>
  );
}

export default ChangePage;
