import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { pilates, yoga } from './classData';

type Props = { open: boolean; onClose: () => void; onJoin: () => void };

// Joining a waitlist asks first, because it is easy to mistake it for a booking.
function WaitlistDialog({ open, onClose, onJoin }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="waitlist-title">
      <DialogTitle id="waitlist-title">Join the {pilates.name} waitlist?</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 1 }}>This is not a booking. You do not have a spot.</Typography>
        <List dense disablePadding>
          <ListItem disableGutters>
            <ListItemText primary={`You would be number ${pilates.peopleOnWaitlist + 1} of ${pilates.peopleOnWaitlist + 1}.`} />
          </ListItem>
          <ListItem disableGutters>
            <ListItemText primary="If a spot opens, we email you and you choose whether to take it." />
          </ListItem>
          <ListItem disableGutters>
            <ListItemText primary={`${pilates.name} overlaps ${yoga.name}. Taking it would replace a ${yoga.name} booking.`} />
          </ListItem>
        </List>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'flex-start', gap: 1 }}>
        <Button variant="contained" size="large" onClick={onJoin}>
          Join waitlist
        </Button>
        <Button color="primary" variant="outlined" size="large" onClick={onClose}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default WaitlistDialog;
