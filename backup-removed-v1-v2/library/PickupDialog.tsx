import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import type { ReadyBook } from './books';

const steps = [
  'Go to the holds shelf beside the front desk.',
  'Find your reservation under your name.',
  'Check it out at the desk with your library card.',
];

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: '100px 1fr', columnGap: 2, py: '12px' }}>
        <Typography color="textSecondary">{label}</Typography>
        <Typography component="div">{children}</Typography>
      </Box>
      <Divider />
    </>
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
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={false} aria-labelledby="pickup-title">
      <Typography color="textSecondary">Pickup instructions</Typography>
      <Typography id="pickup-title" variant="h4" component="h2">
        {book.title}
      </Typography>
      <Typography sx={{ mb: 2 }}>{book.author}</Typography>

      <Row label="Collect by">
        <strong>{book.deadline}</strong>
      </Row>
      <Row label="Library">
        <strong>{book.library.name}</strong>
        <br />
        {book.library.address}
        <br />
        Open {book.library.hours}
      </Row>
      <Row label="Reservation">
        <strong>{book.reservation}</strong>
      </Row>
      <Row label="Bring">
        <strong>Your library card</strong>. It is required for pickup.
      </Row>

      <List component="ol" disablePadding sx={{ listStyle: 'decimal', pl: '20px', my: 2 }}>
        {steps.map((step) => (
          <ListItem key={step} disablePadding sx={{ display: 'list-item', '& + &': { mt: 1 } }}>
            <Typography component="span">{step}</Typography>
          </ListItem>
        ))}
      </List>

      <Box sx={{ display: 'flex', gap: '12px' }}>
        {/* Placeholder: no directions yet. */}
        <Button variant="contained" sx={{ px: '24px' }}>
          Get directions
        </Button>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </Box>
    </Dialog>
  );
}

export default PickupDialog;
