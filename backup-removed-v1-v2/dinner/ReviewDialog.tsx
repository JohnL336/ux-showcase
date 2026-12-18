import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import type { BillDetails } from './billDetails';
import type { Split, TipPayer } from './split';
import SplitTable from './SplitTable';

interface Props {
  open: boolean;
  split: Split | null;
  payer: TipPayer;
  details: BillDetails;
  onEdit: () => void;
  onSave: () => void;
}

function ReviewDialog({ open, split, payer, details, onEdit, onSave }: Props) {
  return (
    // onClose covers both the Escape key and clicking outside the popup.
    <Dialog open={open} onClose={onEdit} fullWidth aria-labelledby="review-title">
      <DialogTitle id="review-title" variant="h3" component="h2" sx={{ p: 0, mb: 2 }}>
        Review before saving
      </DialogTitle>
      <DialogContent sx={{ p: 0, flex: '0 1 auto' }}>
        <SplitTable split={split} payer={payer} details={details} />
      </DialogContent>
      <DialogActions disableSpacing sx={{ p: 0, mt: 2, gap: '12px' }}>
        <Button variant="contained" onClick={onSave} sx={{ flex: 1 }}>
          Save split
        </Button>
        <Button variant="contained" color="secondary" onClick={onEdit}>
          Edit
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ReviewDialog;
