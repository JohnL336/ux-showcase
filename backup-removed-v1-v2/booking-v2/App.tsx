import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BookingDialog from './BookingDialog';
import { member, studio } from './classData';
import ConfirmationScreen from './ConfirmationScreen';
import ScheduleScreen from './ScheduleScreen';

function App() {
  const [screen, setScreen] = useState<'schedule' | 'confirmation'>('schedule');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [onWaitlist, setOnWaitlist] = useState(false);
  const [yogaBooked, setYogaBooked] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(screen === 'confirmation' ? 'Booking confirmed' : 'Classes', studio.name);

  function confirmBooking() {
    setYogaBooked(true);
    setBookingOpen(false);
    setScreen('confirmation');
    window.scrollTo(0, 0); // start the confirmation at the top, not where the class cards were
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, gap: 2 }}>
          <Typography variant="h6" component="p" sx={{ flexGrow: 1 }}>
            {studio.name}
          </Typography>
          <Button color="inherit" startIcon={<BookmarkBorderIcon />} onClick={() => setNoticeOpen(true)}>
            My bookings
          </Button>
          <Avatar alt={`Signed in as ${member.name}`} sx={{ bgcolor: 'secondary.main' }}>
            {member.name.charAt(0)}
          </Avatar>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flex: 1, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 } }}>
        {screen === 'confirmation' ? (
          <ConfirmationScreen onBack={() => setScreen('schedule')} />
        ) : (
          <ScheduleScreen
            onWaitlist={onWaitlist}
            yogaBooked={yogaBooked}
            onToggleWaitlist={() => setOnWaitlist(!onWaitlist)}
            onBookYoga={() => setBookingOpen(true)}
          />
        )}
      </Box>

      {/* Prototype notes always sit at the very bottom. */}
      <Box component="footer" sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. My bookings, email, calendar, directions and cancelling do not work. Signed in as {member.name} · {member.status}.
        </Typography>
      </Box>

      <BookingDialog open={bookingOpen} onClose={() => setBookingOpen(false)} onConfirm={confirmBooking} />
      <Snackbar open={noticeOpen} autoHideDuration={4000} onClose={() => setNoticeOpen(false)} message="My bookings is not working in this prototype." />
    </Box>
  );
}

export default App;
