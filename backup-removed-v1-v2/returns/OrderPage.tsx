import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { itemPhoto, items, order } from './returnData';

function OrderPage({ onReturn }: { onReturn: () => void }) {
  return (
    <>
      <Paper variant="hero">
        <Typography variant="h1" sx={{ mb: 2 }}>
          Order #1042
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 2 }}>
          Ordered {order.ordered} · Delivered {order.delivered} · 2 items · Total {order.total}
        </Typography>
        <Paper variant="dark" sx={{ display: 'inline-block', px: 2.5, py: 1.5, backgroundImage: 'none' }}>
          <Typography sx={{ fontWeight: 700 }}>Return by {order.returnBy}.</Typography>
        </Paper>
      </Paper>

      {/* Product tiles. On wider screens every second one sits a little lower. */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: '20px', alignItems: 'start' }}>
        {items.map((item, index) => (
          <Card key={item.id} sx={{ mt: { sm: index % 2 ? 6 : 0 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Square, so the whole product is visible. */}
            <Avatar
              variant="rounded"
              src={itemPhoto(item.id)}
              alt={`${item.color} ${item.name.toLowerCase()}`}
              sx={{ width: '100%', height: 'auto', aspectRatio: '1 / 1' }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 }}>
              <Box>
                <Typography variant="h3" component="h2">
                  {item.name}
                </Typography>
                <Typography sx={{ color: 'text.secondary' }}>
                  {item.color} · Size {item.size}
                </Typography>
              </Box>
              <Typography variant="h3" component="span" sx={{ fontWeight: 700 }}>
                {item.price}
              </Typography>
            </Box>
            <Chip label="Eligible for free return" sx={{ alignSelf: 'flex-start' }} />
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', py: 2 }}>
        <Button variant="contained" onClick={onReturn}>
          Return items
        </Button>
        <Typography sx={{ color: 'text.secondary' }}>You choose which items on the next page.</Typography>
      </Box>
    </>
  );
}

export default OrderPage;
