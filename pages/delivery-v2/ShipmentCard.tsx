import CheckIcon from '@mui/icons-material/Check';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { names } from './data';
import type { Shipment } from './data';

const PLACES = { home: 'Home', pickup: 'Pickup point', other: 'New address' };
const STATES = {
  ok: { label: 'You can receive it', color: 'success' as const, Icon: CheckCircleOutlineIcon },
  check: { label: '', color: 'warning' as const, Icon: ErrorOutlineIcon },
  bad: { label: 'You would miss it', color: 'warning' as const, Icon: ErrorOutlineIcon },
};

type Props = {
  shipment: Shipment;
  title?: string;
  was?: string;
  // The short look for the main page: date, items and status only.
  short?: boolean;
  // Also say where it goes. Used once Sophie has chosen a plan.
  address?: boolean;
};

// One delivery: when, what, and whether Sophie can receive it. No box: it is one plain block.
// The change page also shows the delivery number, the place and a short explanation.
function ShipmentCard({ shipment, title, was, short, address }: Props) {
  const state = STATES[shipment.state];
  // When something is not settled, the chip says what is missing.
  const label = shipment.state !== 'check' ? state.label : shipment.place === 'pickup' ? 'Check how long it’s held' : 'Waiting for a delivery date';
  // "Home, 14 Linden Row" or "Station Pickup Desk, 1 Station Approach": the name first, then the street.
  const [name, ...street] = shipment.where.split(', ');
  const [placeName, placeAddress] = shipment.place === 'other' ? [PLACES.other, shipment.where] : [name, street.join(', ')];
  return (
    // On the main page the status sits at the bottom, so it lines up across both columns.
    <Box sx={short ? { height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' } : undefined}>
      {!short && (
        <Typography variant="subtitle2" component="p">
          {title}
          {was && ` · ${was}`}
        </Typography>
      )}
      <Typography variant="h5" component="p" gutterBottom>
        {shipment.when}
      </Typography>
      {address && (
        <Box sx={{ mb: 1.5 }}>
          <Typography variant="body1">{placeName}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {placeAddress}
          </Typography>
        </Box>
      )}
      {short ? (
        // On the main page each item has its own line with a check mark.
        <Box component="ul" sx={{ listStyle: 'none', m: 0, mb: 1, p: 0 }}>
          {shipment.items.map((item) => (
            <Box component="li" key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.25 }}>
              <CheckIcon fontSize="small" color="primary" aria-hidden />
              <Typography variant="subtitle1" component="span">
                {item.name}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : (
        <Typography variant="subtitle1" component="p">
          {names(shipment.items)}
        </Typography>
      )}
      {!short && (
        <Typography>
          {PLACES[shipment.place]}: {shipment.where}
        </Typography>
      )}
      <Chip size="small" icon={<state.Icon />} color={state.color} label={label} sx={{ mt: short ? 'auto' : 1 }} />
      {!short && (
        <Typography variant="body2" sx={{ mt: 1 }}>
          {shipment.note}
        </Typography>
      )}
    </Box>
  );
}

export default ShipmentCard;
