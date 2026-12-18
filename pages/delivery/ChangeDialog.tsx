import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { POINTS, names, shipments } from './data';
import type { Draft, Item, Kind, Plan } from './data';
import ShipmentCard from './ShipmentCard';

type Props = {
  open: boolean;
  items: Item[];
  current: Plan | null;
  draft: Draft;
  gone: string[]; // choices that are no longer available
  onDraft: (draft: Draft) => void;
  onGone: (key: string) => void;
  onConfirm: (plan: Plan) => void;
  onClose: () => void;
};

const line = { color: 'text.secondary', display: 'block' };
const columns = { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1 };

// A big selectable tile with a radio button.
function Tile({ value, title, selected, off, children }: { value: string; title: string; selected: boolean; off?: string; children: ReactNode }) {
  return (
    <FormControlLabel
      value={value}
      disabled={!!off}
      control={<Radio size="small" sx={{ alignSelf: 'flex-start', py: 0 }} />}
      sx={{ m: 0, p: 1.25, alignItems: 'flex-start', border: 1, borderRadius: 1, borderColor: selected ? 'primary.main' : 'divider', bgcolor: selected ? '#ebf0fd' : off ? '#f5f6fa' : 'transparent' }}
      label={
        <Box sx={{ pl: 0.5 }}>
          <Typography variant="h3" component="p">{title}</Typography>
          {children}
          {off && <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>{off}</Typography>}
        </Box>
      }
    />
  );
}

// Frame 2: choose a new arrangement for the whole order.
function ChangeDialog({ open, items, current, draft, gone, onDraft, onGone, onConfirm, onClose }: Props) {
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [demo, setDemo] = useState(false);
  const [lost, setLost] = useState(''); // the choice that just disappeared
  const [tried, setTried] = useState(false);
  const alert = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lost) alert.current?.scrollIntoView({ block: 'nearest' });
  }, [lost]);

  const extras = items.filter((i) => i.id !== 'laptop');
  const noPoints = POINTS.every((p) => gone.includes(p.id));
  const splitOff =
    extras.length === items.length || extras.length === 0
      ? 'Needs both the laptop and an accessory on the order.'
      : noPoints
        ? 'No pickup points are available any more.'
        : '';

  const { kind, point, address } = draft;
  const plan: Plan | null =
    kind === 'together' ? { kind } : kind === 'split' ? { kind, point } : kind === 'address' ? { kind, address } : null;
  const addressDone = Object.values(address).every((v) => v.trim());
  const ready = !!plan && (kind !== 'split' || !!point);
  const list = plan ? shipments(plan, items) : [];
  const before = shipments(current, items);

  // The date in place now, for the items of one new delivery.
  function was(moving: Item[]) {
    const old = before.filter((s) => s.items.some((i) => moving.includes(i))).map((s) => s.when);
    return `Before: ${[...new Set(old)].join(' and ')}`;
  }

  function close() {
    setLost('');
    setTried(false);
    onClose();
  }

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
    setLost('');
    setTried(false);
    onConfirm(plan);
  }

  const hint = !kind
    ? 'Choose an arrangement to continue.'
    : !ready
      ? 'Choose a pickup point to continue.'
      : 'Nothing changes until you confirm. No items are cancelled.';

  return (
    <Dialog open={open} onClose={close} fullScreen={phone} fullWidth maxWidth="md" aria-labelledby="change-title">
      <DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider', py: 1.5 }}>
        <Typography id="change-title" variant="h2">Choose a new delivery arrangement</Typography>
        <IconButton aria-label="Close without changes" onClick={close}><CloseIcon /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ '&&': { pt: 2 } }}>
        {lost && (
          <Alert ref={alert} severity="warning" sx={{ mb: 2 }}>
            <AlertTitle>{lost} is no longer available</AlertTitle>
            Your order has not changed. {current ? 'Your earlier plan is still in place.' : 'The current dates still apply, and you are away for them.'} Please choose again. Nothing has been picked for you.
          </Alert>
        )}

        <Typography variant="body2" sx={{ mb: 1.5 }}>
          Applies to <strong>every item still on your order</strong> ({names(items)}). You are away 9–13 December.
        </Typography>

        <RadioGroup
          aria-label="Delivery arrangement"
          value={kind}
          onChange={(e) => { setLost(''); onDraft({ ...draft, kind: e.target.value as Kind }); }}
          sx={columns}
        >
          <Tile value="together" title="All together at home" selected={kind === 'together'} off={gone.includes('together') ? 'No longer available' : ''}>
            <Typography variant="body2" sx={line}>Mon 14 Dec, one delivery</Typography>
            {extras.length > 0 && <Typography variant="body2" sx={line}>Accessories move from 9 to 14 Dec</Typography>}
            <Chip size="small" label="Cost not stated" sx={{ mt: 0.75 }} />
          </Tile>
          <Tile value="split" title="Pickup point + home" selected={kind === 'split'} off={splitOff}>
            <Typography variant="body2" sx={line}>Accessories to a pickup point from 9 Dec*</Typography>
            <Typography variant="body2" sx={line}>Laptop home Mon 14 Dec</Typography>
            <Chip size="small" color="success" variant="outlined" label="Pickup is free" sx={{ mt: 0.75 }} />
          </Tile>
          <Tile value="address" title="All to another address" selected={kind === 'address'} off={gone.includes('address') ? 'No longer available' : ''}>
            <Typography variant="body2" sx={line}>Whole order, for example to where you are staying</Typography>
            <Typography variant="body2" sx={line}>Dates not confirmed</Typography>
            <Chip size="small" color="success" variant="outlined" label="Free change" sx={{ mt: 0.75 }} />
          </Tile>
        </RadioGroup>

        {kind === 'split' && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h3" sx={{ mb: 1 }}>Choose a pickup point for: {names(extras)}</Typography>
            <RadioGroup
              aria-label="Pickup point"
              value={point}
              onChange={(e) => { setLost(''); onDraft({ ...draft, point: e.target.value }); }}
              sx={columns}
            >
              {POINTS.map((p) => (
                <Tile key={p.id} value={p.id} title={p.name} selected={point === p.id} off={gone.includes(p.id) ? 'No longer available' : ''}>
                  <Typography variant="body2" sx={line}>{p.address}</Typography>
                  <Typography variant="body2" sx={line}>Hold time not stated</Typography>
                </Tile>
              ))}
            </RadioGroup>
          </Box>
        )}

        {kind === 'address' && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h3" sx={{ mb: 1.5 }}>New delivery address</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' }, gap: 1, alignItems: 'start' }}>
              {([['street', 'Street and number'], ['postcode', 'Postcode'], ['city', 'City']] as const).map(([field, label]) => (
                <TextField
                  key={field}
                  size="small"
                  label={label}
                  value={address[field]}
                  required
                  error={tried && !address[field].trim()}
                  helperText={tried && !address[field].trim() ? 'Please fill this in' : ''}
                  onChange={(e) => onDraft({ ...draft, address: { ...address, [field]: e.target.value } })}
                />
              ))}
            </Box>
          </Box>
        )}

        {plan && (
          <Box sx={{ mt: 2 }} aria-live="polite">
            <Typography variant="h3" sx={{ mb: 1 }}>What you will get</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: list.length > 1 ? '1fr 1fr' : '1fr' }, gap: 1 }}>
              {list.map((s, i) => (
                <ShipmentCard key={s.key} shipment={s} title={list.length > 1 ? `Delivery ${i + 1} of ${list.length}` : 'One delivery'} was={was(s.items)} />
              ))}
            </Box>
            {kind === 'together' && (
              <Typography variant="body2" sx={{ mt: 1, color: 'warning.main' }}>The store has not said whether this option costs extra.</Typography>
            )}
            {kind === 'split' && (
              <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>* Assumed: the accessories still arrive on 9 December.</Typography>
            )}
          </Box>
        )}

        <FormControlLabel
          sx={{ mt: 2, mx: 0, pr: 1.5, border: 1, borderStyle: 'dashed', borderColor: 'divider', borderRadius: 1 }}
          control={<Switch size="small" checked={demo} onChange={(e) => setDemo(e.target.checked)} sx={{ mx: 1 }} />}
          label={<Typography variant="caption">Prototype demo: my choice becomes unavailable when I confirm</Typography>}
        />
      </DialogContent>

      <Box sx={{ borderTop: 1, borderColor: 'divider', px: 2, pb: 2 }}>
        <Typography variant="body2" sx={{ textAlign: 'center', py: 0.75, px: 2, color: 'text.secondary' }}>{hint}</Typography>
        <Button fullWidth size="large" variant="contained" disabled={!ready} onClick={confirm} sx={{ py: 1.25 }}>
          Confirm new delivery plan
        </Button>
      </Box>
    </Dialog>
  );
}

export default ChangeDialog;
