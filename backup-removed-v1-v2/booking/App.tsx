import { useState } from 'react';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BookingDialog from './BookingDialog';
import { member } from './classData';
import ConfirmationScreen from './ConfirmationScreen';
import ScheduleScreen from './ScheduleScreen';

const TOP_BAR_HEIGHT = 64;

function App() {
  const [screen, setScreen] = useState<'schedule' | 'confirmation'>('schedule');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [onWaitlist, setOnWaitlist] = useState(false);
  const [yogaBooked, setYogaBooked] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  function confirmBooking() {
    setYogaBooked(true);
    setBookingOpen(false);
    setScreen('confirmation');
    window.scrollTo(0, 0); // start the confirmation at the top, not where the class cards were
  }

  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}
      >
        {/* On a phone the "signed in" text is hidden; the initial in the circle stays. */}
        <Toolbar
          sx={{ width: '100%', maxWidth: 1164, mx: 'auto', minHeight: TOP_BAR_HEIGHT, px: { xs: 2, sm: 4 }, gap: 1.5 }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="accent" component="div" sx={{ fontSize: '1.75rem', color: 'primary.main', lineHeight: 1 }}>
              Northside
            </Typography>
            <Typography variant="overline" component="div" sx={{ lineHeight: 1.4, color: 'text.secondary' }}>
              Studio
            </Typography>
          </Box>
          <Button color="inherit" startIcon={<BookmarkBorderIcon />} onClick={() => setNoticeOpen(true)}>
            My bookings
          </Button>
          <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.secondary' }}>
            Signed in as <strong>{member.name}</strong> · {member.status}
          </Typography>
          <Avatar
            alt={`Signed in as ${member.name}`}
            sx={{ width: 36, height: 36, bgcolor: 'primary.light', color: 'primary.dark', fontSize: '0.875rem' }}
          >
            {member.name.charAt(0)}
          </Avatar>
        </Toolbar>
      </AppBar>
      <Box
        component="main"
        sx={{ minHeight: `calc(100vh - ${TOP_BAR_HEIGHT}px)`, display: 'flex', flexDirection: 'column' }}
      >
        {screen === 'confirmation' ? (
          <ConfirmationScreen onBack={() => setScreen('schedule')} />
        ) : (
          <Box sx={{ px: { xs: 2, sm: 4 } }}>
            <ScheduleScreen
              onWaitlist={onWaitlist}
              yogaBooked={yogaBooked}
              onToggleWaitlist={() => setOnWaitlist(!onWaitlist)}
              onBookYoga={() => setBookingOpen(true)}
            />
          </Box>
        )}
      </Box>
      <BookingDialog open={bookingOpen} onClose={() => setBookingOpen(false)} onConfirm={confirmBooking} />
      <Snackbar
        open={noticeOpen}
        autoHideDuration={4000}
        onClose={() => setNoticeOpen(false)}
        message="My bookings is not working in this prototype."
      />
    </>
  );
}

export default App;
