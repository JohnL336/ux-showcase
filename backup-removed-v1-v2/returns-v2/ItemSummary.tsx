import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { itemPhoto, type items } from './returnData';

// The photo, name, size and price of one item.
function ItemSummary({ item }: { item: (typeof items)[number] }) {
  return (
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
      {/* No description here: the item name is written right next to it. */}
      <Avatar variant="rounded" src={itemPhoto(item.id)} alt="" sx={{ width: { xs: 52, sm: 72 }, height: { xs: 52, sm: 72 } }} />
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="subtitle1" component="span">
          {item.name}
        </Typography>
        <Typography component="span" sx={{ color: 'text.secondary' }}>
          {item.color} · Size {item.size}
        </Typography>
      </Box>
      <Typography component="span" sx={{ fontWeight: 700 }}>
        {item.price}
      </Typography>
    </Box>
  );
}

export default ItemSummary;
