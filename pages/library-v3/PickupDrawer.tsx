import type { ReactNode } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Step from '@mui/material/Step';
import StepContent from '@mui/material/StepContent';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import BookCover from './BookCover';
import type { ReadyBook } from './books';

const steps = [
  'Go to the holds shelf beside the front desk.',
  'Find your reservation under your name.',
  'Check it out at the desk with your library card.',
];

// One row: the label on the left, the value on the right.
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: 2, py: 1.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" component="div">
        {children}
      </Typography>
    </Box>
  );
}

type Props = { book: ReadyBook; open: boolean; onClose: () => void; onDirections: () => void };

// Frame 2: the pickup instructions slide in from the right, so the list stays in view behind them.
// MUI's Drawer closes on Escape and on a click outside it.
function PickupDrawer({ book, open, onClose, onDirections }: Props) {
  const due = book.status === 'due';
  return (
    <Drawer anchor="right" open={open} onClose={onClose} slotProps={{ paper: { 'aria-labelledby': 'pickup-title', sx: { width: { xs: '100%', sm: 440 }, display: 'flex', flexDirection: 'column' } } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 1.5 }}>
        <Typography variant="subtitle1" component="p">
          Pickup instructions
        </Typography>
        <IconButton aria-label="Close" onClick={onClose} edge="end">
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 3 }}>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', mb: 3 }}>
          <BookCover title={book.title} author={book.author} color={book.cover} width={88} />
          <Box sx={{ minWidth: 0 }}>
            <Chip size="small" color={due ? 'warning' : 'success'} label={due ? 'Collect first' : 'Ready for pickup'} sx={{ mb: 1 }} />
            <Typography id="pickup-title" variant="h5" component="h2">
              {book.title}
            </Typography>
            <Typography variant="body2">{book.author}</Typography>
          </Box>
        </Box>

        <Divider />
        <Row label="Collect by">
          <b>{book.deadline}</b>
        </Row>
        <Divider />
        <Row label="Library">
          <b>{book.library.name}</b>
          <br />
          {book.library.address}
          <br />
          Open {book.library.hours}
        </Row>
        <Divider />
        <Row label="Reservation">{book.reservation}</Row>
        <Divider />
        <Row label="Bring">
          <b>Your library card.</b> It is required for pickup.
        </Row>
        <Divider />

        <Typography variant="h6" component="h3" sx={{ mt: 3, mb: 2 }}>
          What to do there
        </Typography>
        <Stepper orientation="vertical" activeStep={-1}>
          {steps.map((step, index) => (
            <Step key={step} expanded>
              <StepLabel
                slotProps={{ stepIcon: { icon: index + 1 } }}
                sx={{ '& .MuiStepIcon-root': { color: 'primary.main' }, '& .MuiStepLabel-label': { typography: 'body1' } }}
              >
                {step}
              </StepLabel>
              <StepContent sx={{ display: index === steps.length - 1 ? 'none' : undefined, minHeight: 8 }} />
            </Step>
          ))}
        </Stepper>
      </Box>

      <Divider />
      <Box sx={{ display: 'flex', gap: 1, px: 3, py: 2 }}>
        {/* Placeholder: no directions yet. */}
        <Button variant="contained" size="large" onClick={onDirections}>
          Get directions
        </Button>
        <Button color="primary" variant="outlined" size="large" onClick={onClose}>
          Close
        </Button>
      </Box>
    </Drawer>
  );
}

export default PickupDrawer;
