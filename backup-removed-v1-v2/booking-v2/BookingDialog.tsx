import { useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { yoga, yogaWhen } from './classData';
import Detail from './Detail';

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

// The booking popup. It closes with the X, the Esc key, or a click outside the window.
// What decides the booking is shown first; the extra class information is folded away.
function BookingDialog({ open, onClose, onConfirm }: Props) {
  const theme = useTheme();
  const onPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const [more, setMore] = useState(false);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" fullScreen={onPhone} aria-labelledby="booking-title">
      <DialogTitle id="booking-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 2 }}>
        <Typography variant="h5" component="span">
          Book {yoga.name}
        </Typography>
        <IconButton aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        {/* The room, instructor and level are already on the class card, so only the day and time are repeated, once. */}
        <Typography variant="subtitle1" component="p" sx={{ mb: 1 }}>
          {yogaWhen}
        </Typography>
        <Detail small label="Cost">$0, included in your membership</Detail>
        <Detail small label="Cancelling">{yoga.cancelling}</Detail>

        <Accordion disableGutters elevation={0} expanded={more} onChange={(_, next) => setMore(next)} sx={{ mt: 2, '&::before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0 }}>
            <Typography variant="subtitle1" component="span">
              About this class
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            <Detail small label="About">{yoga.about}</Detail>
            <Detail small label="Arrive">{yoga.arrive}</Detail>
            <Detail small label="Bring">{yoga.bring}</Detail>
          </AccordionDetails>
        </Accordion>
      </DialogContent>

      {/* The notice and the buttons stay in view while the details scroll. */}
      <DialogActions disableSpacing sx={{ display: 'block', px: 3, py: 3 }}>
        <Typography variant="caption" component="p" sx={{ mb: 2 }}>
          Your spot is not held until you confirm.
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'flex-start', gap: 2 }}>
          <Button variant="contained" size="large" onClick={onConfirm}>
            Confirm booking
          </Button>
          <Button size="large" onClick={onClose}>
            Cancel
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}

export default BookingDialog;
