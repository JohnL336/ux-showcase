import BackpackOutlinedIcon from '@mui/icons-material/BackpackOutlined';
import LaptopMacIcon from '@mui/icons-material/LaptopMac';
import MouseOutlinedIcon from '@mui/icons-material/MouseOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { ITEMS, euro } from './data';
import type { ItemId } from './data';

const ICONS = { laptop: LaptopMacIcon, mouse: MouseOutlinedIcon, sleeve: BackpackOutlinedIcon };

// The items, each with its own quiet "Cancel item" link.
function ItemsCard({ cancelled, onCancel }: { cancelled: ItemId[]; onCancel: (id: ItemId) => void }) {
  return (
    <Card sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="h2">Items</Typography>
        <Typography variant="body2">{ITEMS.length - cancelled.length} of {ITEMS.length}</Typography>
      </Box>
      {ITEMS.map((item) => {
        const gone = cancelled.includes(item.id);
        const Icon = ICONS[item.id];
        const text = { textDecoration: gone ? 'line-through' : 'none', color: gone ? 'text.secondary' : 'text.primary' };
        return (
          <Box key={item.id} sx={{ display: 'flex', gap: 1.25, py: 1.25, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
            <Avatar sx={{ bgcolor: '#f0f2f9', color: 'text.primary', width: 36, height: 36 }}><Icon fontSize="small" /></Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                <Typography variant="body2" sx={{ ...text, fontWeight: 600 }}>{item.name}</Typography>
                <Typography variant="body2" sx={text}>{euro(item.price)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 1, mt: 0.5, minHeight: 30 }}>
                {gone ? (
                  <Chip size="small" label="Cancelled" />
                ) : (
                  <>
                    <Chip size="small" variant="outlined" color={item.delayed ? 'warning' : 'success'} label={item.delayed ? 'Delayed' : 'Ready for delivery'} />
                    <Button size="small" color="inherit" sx={{ color: 'text.secondary', textDecoration: 'underline', ml: 'auto', minWidth: 0 }} onClick={() => onCancel(item.id)} aria-label={`Cancel item: ${item.name}`}>
                      Cancel item
                    </Button>
                  </>
                )}
              </Box>
            </Box>
          </Box>
        );
      })}
    </Card>
  );
}

export default ItemsCard;
