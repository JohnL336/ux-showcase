import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { euro, names } from './data';
import type { Item } from './data';

type Props = { item: Item | undefined; others: Item[]; onKeep: () => void; onCancel: () => void };

// Cancelling has its own confirmation, away from rescheduling.
function CancelDialog({ item, others, onKeep, onCancel }: Props) {
  return (
    <Dialog open={!!item} onClose={onKeep} maxWidth="xs" fullWidth aria-labelledby="cancel-title">
      {item && (
        <>
          <DialogTitle id="cancel-title">Cancel the {item.name.toLowerCase()}?</DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mb: 1.5 }}>
              <strong>{item.name} ({euro(item.price)})</strong> will be removed from your order. You will not receive it.
            </Typography>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              {others.length ? `Stays on your order: ${names(others)}.` : 'This is the last item, so nothing will be delivered.'}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1.5, color: 'text.secondary' }}>
              The store has not said how or when refunds are paid. This prototype assumes you cannot undo a cancellation.
            </Typography>
            <Typography variant="body2">Only want a different date or place? Keep the item and use “Change delivery” instead.</Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
            <Button variant="outlined" color="error" onClick={onCancel}>Yes, cancel item</Button>
            <Button variant="contained" onClick={onKeep} autoFocus>Keep item</Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

export default CancelDialog;
