import { Fragment } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { summaryPaper } from './summaryPaper';
import { itemPhoto, items, order } from './returnData';
import { mainPaper } from '../_v2/withV2Rules';

// Page 1: the order, the items, and the one action.
function OrderPage({ onReturn }: { onReturn: () => void }) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Typography variant="h4" component="h1">
          Order #1042
        </Typography>

        {/* No visible heading here, so screen readers get the name from aria-label. */}
        <Box component="section" aria-label="Items">
          {items.map((item, i) => (
            <Fragment key={item.id}>
              {i > 0 && <Divider />}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
                <Avatar variant="rounded" src={itemPhoto(item.id)} alt={`${item.color} ${item.name.toLowerCase()}`} sx={{ width: { xs: 64, sm: 96 }, height: { xs: 64, sm: 96 } }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" component="h3">
                    {item.name}
                  </Typography>
                  <Typography gutterBottom>
                    {item.color} · Size {item.size}
                  </Typography>
                  <Chip size="small" color="primary" label="Eligible for free return" />
                </Box>
                <Typography variant="subtitle1" component="span">
                  {item.price}
                </Typography>
              </Box>
            </Fragment>
          ))}
        </Box>

        {/* Runs edge to edge of the white paper: the negative margin cancels the paper's padding (mainPaper). */}
        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        {/* The one action of the page, at the end. */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
          <Button variant="contained" size="large" onClick={onReturn}>
            Return items
          </Button>
          <Typography variant="caption">You choose which items on the next page.</Typography>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="order-title" sx={{ ...summaryPaper, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="order-title" gutterBottom>
            Order details
          </Typography>
          <DetailRows
            rows={[
              { label: 'Return by', value: order.returnBy },
              { label: 'Total', value: order.total },
              // The less important rows: smaller and inset.
              { label: 'Ordered', value: order.ordered, minor: true },
              { label: 'Delivered', value: order.delivered, minor: true },
            ]}
          />
        </Box>
      </Grid>
    </Grid>
  );
}

export default OrderPage;
