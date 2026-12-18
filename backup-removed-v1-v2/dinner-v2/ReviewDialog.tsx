import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import type { BillDetails } from './billDetails';
import type { Split } from './split';
import SplitTable from './SplitTable';

interface Props {
  open: boolean;
  split: Split | null;
  details: BillDetails;
  onEdit: () => void;
  onSave: () => void;
}

function ReviewDialog({ open, split, details, onEdit, onSave }: Props) {
  return (
    // onClose covers both the Escape key and clicking outside the popup.
    <Dialog
      open={open}
      onClose={onEdit}
      fullWidth
      maxWidth="sm"
      aria-labelledby="review-title"
      // Doubles the outer padding: the sections keep their own 24px, this adds another 24px (12px on phones).
      // The popup is narrower than MUI's "sm" (600px): 520px.
      slotProps={{ paper: { sx: { p: { xs: 1.5, sm: 3 }, maxWidth: 520 } } }}
    >
      <DialogTitle id="review-title" variant="h5" component="h2">
        Review before saving
      </DialogTitle>
      <DialogContent>
        <SplitTable split={split} details={details} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, justifyContent: 'flex-start' }}>
        <Button variant="contained" size="large" onClick={onSave}>
          Save split
        </Button>
        <Button size="large" onClick={onEdit}>
          Edit
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ReviewDialog;
