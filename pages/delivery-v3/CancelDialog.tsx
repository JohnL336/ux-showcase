import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { usd } from './data';
import type { Item } from './data';

type Props = { item: Item | undefined; others: Item[]; onKeep: () => void; onCancel: () => void };

// Cancelling has its own confirmation, away from rescheduling.
function CancelDialog({ item, others, onKeep, onCancel }: Props) {
  return (
    <Dialog open={!!item} onClose={onKeep} maxWidth="xs" fullWidth aria-labelledby="cancel-title">
      {item && (
        <>
          <DialogTitle id="cancel-title">Cancel the {item.name.toLowerCase()}?</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography>
              {item.name} ({usd(item.price)}) will be removed from your order. You will not receive it.
            </Typography>
            {others.length === 0 && <Typography>This is the last item, so nothing will be delivered.</Typography>}
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Only want a different date or place? Keep the item and use “Change delivery” instead.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1, justifyContent: 'flex-start' }}>
            <Button variant="contained" size="large" onClick={onKeep} autoFocus>
              Keep item
            </Button>
            <Button color="error" size="large" onClick={onCancel}>
              Yes, cancel item
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

export default CancelDialog;
