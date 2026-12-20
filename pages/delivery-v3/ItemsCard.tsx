import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import { ITEMS, usd } from './data';
import type { ItemId } from './data';

type Props = { cancelled: ItemId[]; onCancel: (id: ItemId) => void; onRestore: (id: ItemId) => void };

// The items as a list, so nothing scrolls sideways on a phone.
function ItemsCard({ cancelled, onCancel, onRestore }: Props) {
  return (
    <List disablePadding aria-label="Items on your order">
      {ITEMS.map((item, i) => {
        const gone = cancelled.includes(item.id);
        return (
          <ListItem key={item.id} disableGutters divider={i < ITEMS.length - 1} sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 1, py: 2 }}>
            {/* The pictures live in public/delivery-pics. The name is beside it, so no alt text. */}
            <Avatar variant="rounded" src={`${import.meta.env.BASE_URL}delivery-pics/${item.id}.jpg`} alt="" sx={{ width: 56, height: 56 }} />
            <Box sx={{ flex: '1 1 140px' }}>
              <Typography sx={{ fontWeight: 600, ...(gone && { textDecoration: 'line-through' }) }}>{item.name}</Typography>
              <Typography variant="body2">{usd(item.price)}</Typography>
            </Box>
            <Chip size="small" color={gone ? 'error' : item.delayed ? 'warning' : 'success'} label={gone ? 'Cancelled' : item.delayed ? 'Delayed' : 'Ready for delivery'} />
            <Box sx={{ width: { xs: '100%', sm: 120 }, textAlign: 'right' }}>
              {gone ? (
                <Button onClick={() => onRestore(item.id)} aria-label={`Restore item: ${item.name}`}>
                  Restore
                </Button>
              ) : (
                <Button color="error" onClick={() => onCancel(item.id)} aria-label={`Cancel item: ${item.name}`}>
                  Cancel item
                </Button>
              )}
            </Box>
          </ListItem>
        );
      })}
    </List>
  );
}

export default ItemsCard;
