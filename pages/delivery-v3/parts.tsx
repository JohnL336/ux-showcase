import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { HOME_ADDRESS, ITEMS, ORDER, usd } from './data';
import type { Item, Shipment } from './data';
import ShipmentCard from './ShipmentCard';

// The deliveries of one plan in one outlined box, side by side on wide screens.
export function Deliveries({ list, address }: { list: Shipment[]; address: boolean }) {
  return (
    <Paper variant="outlined">
      <Grid container columns={12}>
        {list.map((s, i) => (
          <Grid
            key={s.key}
            size={{ xs: 12, sm: list.length > 1 ? 6 : 12 }}
            sx={{ p: 3, borderColor: 'divider', borderStyle: 'solid', borderWidth: 0, borderTopWidth: { xs: i ? 1 : 0, sm: 0 }, borderLeftWidth: { sm: i ? 1 : 0 } }}
          >
            <ShipmentCard shipment={s} short address={address} />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}

// One "label: value" line.
function Line({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography>{label}</Typography>
      <Typography sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );
}

// The side column: the order at a glance.
export function Summary({ active }: { active: Item[] }) {
  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h6" component="h2">
          Order {ORDER}
        </Typography>
        <Line label="Items" value={`${active.length} of ${ITEMS.length}`} />
        <Line label="Total" value={usd(active.reduce((sum, i) => sum + i.price, 0))} />
      </Box>
      <Divider />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h6" component="h2">
          You are away
        </Typography>
        <Typography>9 – 13 December. Back on the 14th.</Typography>
      </Box>
      <Divider />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h6" component="h2">
          Home address
        </Typography>
        <Typography>Sophie, {HOME_ADDRESS}</Typography>
      </Box>
    </>
  );
}
