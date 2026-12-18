import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Slide from '@mui/material/Slide';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { yoga } from './classData';
import Detail from './Detail';
import Photo from './Photo';
import SpotsChip from './SpotsChip';
import YogaDetails from './YogaDetails';

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

// The booking popup. It closes with the X, the Esc key, or a click outside the window.
// On a phone it slides up from the bottom of the screen; on a computer it fades in at the centre.
function BookingDialog({ open, onClose, onConfirm }: Props) {
  const theme = useTheme();
  const onPhone = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="booking-title"
      slots={onPhone ? { transition: Slide } : undefined}
      slotProps={onPhone ? { transition: { direction: 'up' } as object } : undefined}
      sx={{
        '& .MuiDialog-container': { alignItems: { xs: 'flex-end', sm: 'center' } },
        '& .MuiDialog-paper': {
          // Phone: a sheet as wide as the screen, rounded only at the top.
          m: { xs: 0, sm: 4 },
          width: { xs: '100%', sm: 'calc(100% - 64px)' },
          maxHeight: { xs: '92%', sm: 'calc(100% - 64px)' },
          borderRadius: { xs: '24px 24px 0 0', sm: '24px' },
          bgcolor: 'background.default',
        },
      }}
    >
      {/* Photo header, in the same style as the class cards */}
      <Box sx={{ position: 'relative', height: 150, flexShrink: 0 }}>
        <Photo file="yoga.jpg" alt="Yoga class" position="center 30%" />
        <Box
          sx={{
            position: 'absolute',
            insetInline: 0,
            bottom: 0,
            px: { xs: 2, sm: 4 },
            pt: 6,
            pb: 1.5,
            background: 'linear-gradient(transparent, rgba(25, 45, 37, 0.85))',
            color: '#fff',
          }}
        >
          <SpotsChip warning label={`${yoga.spotsLeft} spots left`} />
          <Typography id="booking-title" variant="h4" component="h2" sx={{ mt: 0.5 }}>
            Book {yoga.name}
          </Typography>
        </Box>
        <IconButton
          aria-label="Close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            bgcolor: 'background.default',
            '&:hover': { bgcolor: 'primary.light' },
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <DialogContent sx={{ px: { xs: 2, sm: 4 }, py: 1 }}>
        <YogaDetails />
        <Detail label="About">{yoga.about}</Detail>
        <Detail label="Arrive">{yoga.arrive}</Detail>
        <Detail label="Cost">
          <strong>£0</strong>
          {yoga.cost.replace('£0', '')}
        </Detail>
        <Detail label="Cancelling">{yoga.cancelling}</Detail>
        <Detail label="Bring">{yoga.bring}</Detail>
      </DialogContent>

      {/* The button stays in view while the details scroll */}
      <DialogActions
        disableSpacing
        sx={{ flexDirection: 'column', gap: 1, px: { xs: 2, sm: 4 }, py: 2, borderTop: 1, borderColor: 'divider' }}
      >
        <Button variant="contained" size="large" fullWidth onClick={onConfirm}>
          Confirm booking
        </Button>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Your spot is not held until you confirm.
        </Typography>
      </DialogActions>
    </Dialog>
  );
}

export default BookingDialog;
