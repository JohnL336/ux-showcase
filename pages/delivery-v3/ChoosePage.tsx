import { useState } from 'react';
import type { ReactNode } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import reveal from '../_v2/reveal';
import AddressFields from './AddressFields';
import MapDialog from './MapDialog';
import { POINTS } from './data';
import type { Draft, Item, Kind } from './data';

type Props = {
  items: Item[];
  draft: Draft;
  gone: string[]; // choices that are no longer available
  lost: string; // the choice that just disappeared
  onDraft: (draft: Draft) => void;
  onReview: () => void;
  onBack: () => void;
};

const PLACES = { together: 'Home', split: 'Pickup point and home', address: 'Another address' };

// One choice: a card that is selected by tapping anywhere on it.
function Option({ on, off, title, when, note, children, onPick }: { on: boolean; off: boolean; title: string; when: string; note?: string; children: ReactNode; onPick: () => void }) {
  return (
    <Card variant="outlined" sx={{ borderWidth: 2, borderColor: on ? 'primary.main' : 'divider' }}>
      <CardActionArea role="radio" aria-checked={on} disabled={off} onClick={onPick} sx={{ p: { xs: 2, sm: 3 }, opacity: off ? 0.5 : 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography>{title}</Typography>
          {on ? <RadioButtonCheckedIcon color="primary" /> : <RadioButtonUncheckedIcon color="primary" />}
        </Box>
        <Typography variant="h5" component="p" sx={{ mt: 0.5 }}>
          {when}
        </Typography>
        {children}
        {off && <Typography variant="subtitle2">No longer available</Typography>}
        {!off && note && <Chip size="small" color="primary" label={note} sx={{ mt: 1.5 }} />}
      </CardActionArea>
    </Card>
  );
}

// The items of one delivery, each with a tick.
function Ticks({ items }: { items: Item[] }) {
  return (
    <Box component="span" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, mt: 1 }}>
      {items.map((item) => (
        <Box component="span" key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CheckIcon fontSize="small" color="primary" aria-hidden />
          <Typography component="span">{item.name}</Typography>
        </Box>
      ))}
    </Box>
  );
}

// Step 2: choose one arrangement for the whole order.
function ChoosePage({ items, draft, gone, lost, onDraft, onReview, onBack }: Props) {
  const [mapPoint, setMapPoint] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const { kind, point, address } = draft;
  const extras = items.filter((i) => i.id !== 'laptop');
  const noPoints = POINTS.every((p) => gone.includes(p.id));
  // Two choices open more questions below, so bring those into view.
  function pick(next: Kind) {
    onDraft({ ...draft, kind: next });
    if (next === 'split') reveal('point-section');
    if (next === 'address') reveal('address-section');
  }
  const ready = !!kind && (kind !== 'split' || !!point);

  function review() {
    setTried(true);
    if (kind === 'address' && !Object.values(address).every((v) => v.trim())) return;
    onReview();
  }

  return (
    <>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Choose a new arrangement
        </Typography>
        <Typography>Nothing changes until you confirm. No item is cancelled.</Typography>
      </Box>

      {lost && (
        <Alert severity="warning">
          <AlertTitle>{lost} is no longer available</AlertTitle>
          Your order has not changed. Please choose again. Nothing has been picked for you.
        </Alert>
      )}

      <Box role="radiogroup" aria-label="Delivery arrangement" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Option on={kind === 'together'} off={gone.includes('together')} title="Everything together" when="Mon 14 Dec" note="You are back home" onPick={() => pick('together')}>
          <Typography>{PLACES.together}</Typography>
          <Ticks items={items} />
        </Option>
        {extras.length > 0 && (
          <Option on={kind === 'split'} off={noPoints} title={PLACES.split} when="From Wed 9 Dec*" note="Pickup is free" onPick={() => pick('split')}>
            <Typography>Accessories to a pickup point. {items.length > extras.length ? 'Laptop to your home on 14 December.' : ''}</Typography>
            <Ticks items={extras} />
          </Option>
        )}
        <Option on={kind === 'address'} off={gone.includes('address')} title={PLACES.address} when="Date not confirmed" note="Free change" onPick={() => pick('address')}>
          <Typography>The whole order goes to the new address.</Typography>
          <Ticks items={items} />
        </Option>
      </Box>

      {kind === 'split' && (
        <Box component="section" id="point-section" aria-labelledby="point-title" sx={{ scrollMarginTop: 16 }}>
          <Typography variant="h6" component="h2" id="point-title" gutterBottom>
            Choose a pickup point
          </Typography>
          <RadioGroup aria-labelledby="point-title" value={point} onChange={(e) => onDraft({ ...draft, point: e.target.value })}>
            {POINTS.map((p) => (
              <Box key={p.id} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 1, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
                <FormControlLabel
                  value={p.id}
                  disabled={gone.includes(p.id)}
                  control={<Radio />}
                  sx={{ flex: '1 1 220px' }}
                  label={
                    <Box>
                      <Typography>{p.name}</Typography>
                      <Typography variant="body2">{gone.includes(p.id) ? 'No longer available' : p.address}</Typography>
                    </Box>
                  }
                />
                <Button startIcon={<PlaceOutlinedIcon />} onClick={() => setMapPoint(p.id)} aria-label={`See location on map: ${p.name}`} sx={{ ml: 'auto' }}>
                  See on map
                </Button>
              </Box>
            ))}
          </RadioGroup>
          <MapDialog pointId={mapPoint} onClose={() => setMapPoint(null)} />
        </Box>
      )}

      {kind === 'address' && (
        <Box component="section" id="address-section" aria-labelledby="address-title" sx={{ scrollMarginTop: 16 }}>
          <Typography variant="h6" component="h2" id="address-title" sx={{ mb: 2 }}>
            New delivery address
          </Typography>
          <AddressFields address={address} tried={tried} onChange={(next) => onDraft({ ...draft, address: next })} />
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Button variant="contained" size="large" fullWidth disabled={!ready} onClick={review}>
          Review change
        </Button>
        <Button fullWidth onClick={onBack}>
          Keep my current plan
        </Button>
      </Box>
    </>
  );
}

export default ChoosePage;
