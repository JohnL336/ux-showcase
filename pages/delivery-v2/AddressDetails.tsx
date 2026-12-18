import { sidePaper } from '../_v2/sidePaper';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { HOME_ADDRESS, POINTS } from './data';
import type { Plan, Shipment } from './data';

// The lines of one address, as they would be written on a parcel.
function lines(shipment: Shipment, plan: Plan | null): string[] {
  if (shipment.place === 'home') return ['Sophie', HOME_ADDRESS];
  if (plan?.kind === 'split') {
    const point = POINTS.find((p) => p.id === plan.point);
    if (point) return [point.name, point.address];
  }
  if (plan?.kind === 'address') {
    const { street, postcode, city } = plan.address;
    return ['Sophie', street.trim(), `${postcode.trim()} ${city.trim()}`];
  }
  return [shipment.where];
}

const TITLES = { home: 'Home', pickup: 'Pickup point', other: 'New address' };

// Where the order is going. Only the addresses: dates and items are in the delivery plan.
function AddressDetails({ list, plan }: { list: Shipment[]; plan: Plan | null }) {
  // Two deliveries to the same place share one address.
  const places = [...new Set(list.map((s) => s.place))];

  return (
    <Box component="section" aria-labelledby="address-heading" sx={sidePaper}>
      <Typography variant="h6" component="h2" id="address-heading" gutterBottom>
        {places.length > 1 ? 'Delivery addresses' : 'Delivery address'}
      </Typography>
      {places.length === 0 && <Typography>No deliveries. All items are cancelled.</Typography>}

      {places.map((place, i) => {
        return (
          <Box key={place}>
            {i > 0 && <Divider sx={{ my: 3 }} />}
            <Typography variant="subtitle1" component="h3" gutterBottom>
              {TITLES[place]}
            </Typography>
            <Box component="address" sx={{ fontStyle: 'normal' }}>
              {lines(list.find((s) => s.place === place)!, plan).map((line) => (
                <Typography key={line}>{line}</Typography>
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

export default AddressDetails;
