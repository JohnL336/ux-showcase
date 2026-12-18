import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import type { ReadyBook } from './books';

const steps = [
  'Go to the holds shelf beside the front desk.',
  'Find your reservation under your name.',
  'Check it out at the desk with your library card.',
];

// One row: the label on the left, the value on the right. Same text style in both.
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '100px 1fr', sm: '120px 1fr' }, gap: 2, py: 1.5, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" component="div">
        {children}
      </Typography>
    </Box>
  );
}

interface PickupDialogProps {
  book: ReadyBook;
  open: boolean;
  onClose: () => void;
}

function PickupDialog({ book, open, onClose }: PickupDialogProps) {
  return (
    // MUI's Dialog already closes on Escape and on a click outside it.
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="pickup-title">
      <DialogTitle id="pickup-title">
        <Typography variant="h5" component="span">
          {book.title}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Row label="Collect by">{book.deadline}</Row>
        <Row label="Library">
          {book.library.name}
          <br />
          {book.library.address}
          <br />
          Open {book.library.hours}
        </Row>
        <Row label="Reservation">{book.reservation}</Row>
        <Row label="Bring">Your library card. It is required for pickup.</Row>

        <Typography variant="subtitle1" component="h3" sx={{ mt: 3 }}>
          What to do there
        </Typography>
        {/* A numbered list; each number sits in a circle. */}
        <List component="ol" disablePadding sx={{ listStyle: 'none', pl: 0, mt: 1 }}>
          {steps.map((step, index) => (
            <ListItem key={step} disableGutters sx={{ alignItems: 'flex-start', gap: 1 }}>
              <Avatar sx={{ width: 24, height: 24, typography: 'caption', fontWeight: 600, bgcolor: 'primary.main', flexShrink: 0 }}>
                {index + 1}
              </Avatar>
              <Typography component="span">{step}</Typography>
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, justifyContent: 'flex-start' }}>
        {/* Placeholder: no directions yet. */}
        <Button variant="contained" size="large">
          Get directions
        </Button>
        <Button size="large" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default PickupDialog;
