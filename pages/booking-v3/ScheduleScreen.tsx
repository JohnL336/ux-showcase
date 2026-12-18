import CheckIcon from '@mui/icons-material/Check';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { pilates, schedule, studio, yoga } from './classData';
import DayStrip from './DayStrip';
import Photo from './Photo';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  onWaitlist: boolean;
  yogaBooked: boolean;
  onJoinWaitlist: () => void;
  onLeaveWaitlist: () => void;
  onBookYoga: () => void;
};

// Frame 1: the evening on one time line, the two classes side by side, then the waitlist state.
function ScheduleScreen({ onWaitlist, yogaBooked, onJoinWaitlist, onLeaveWaitlist, onBookYoga }: Props) {
  const classes = [
    {
      ...pilates,
      photo: 'pilates.jpg',
      chip: onWaitlist ? <Chip color="info" label={`Waitlist · #${pilates.peopleOnWaitlist + 1}, not booked`} /> : <Chip disabled label={`Full · ${pilates.peopleOnWaitlist} on waitlist`} />,
      action: onWaitlist ? (
        <Button color="primary" variant="outlined" size="large" fullWidth onClick={onLeaveWaitlist}>
          Leave waitlist
        </Button>
      ) : (
        <Button color="primary" variant="outlined" size="large" fullWidth onClick={onJoinWaitlist}>
          Join waitlist
        </Button>
      ),
      note: 'No spot yet. The waitlist is not a booking.',
    },
    {
      ...yoga,
      photo: 'yoga.jpg',
      chip: <Chip color="success" label={`${yoga.spotsLeft - (yogaBooked ? 1 : 0)} spots left`} />,
      action: (
        <Button variant="contained" size="large" fullWidth disabled={yogaBooked} onClick={onBookYoga}>
          {yogaBooked ? 'Booked' : 'Book Yoga'}
        </Button>
      ),
      note: 'Your spot is not held until you confirm.',
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 4, lg: 6 } }}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          {schedule.date} {schedule.year}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Chip label={schedule.timeFilter} />
          <Chip label={`${studio.location}, ${studio.address}`} />
          <Chip color="success" icon={<CheckIcon />} label="Included in your membership" />
        </Box>
      </Box>

      {/* The overlap, seen once, before the cards. */}
      <Box component="section" aria-labelledby="evening-title" sx={{ ...mainPaper, alignSelf: 'stretch', gap: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
          <EventBusyIcon color="secondary" aria-hidden />
          <Box>
            <Typography variant="h6" component="h2" id="evening-title">
              These two classes overlap
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Together they run from 6:00 to 7:30 p.m., and both are on from 6:30 to 6:50 p.m. You can attend one.
            </Typography>
          </Box>
        </Box>
        <DayStrip />
      </Box>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 4, md: 6 }} columnSpacing={{ xs: 2, md: 4 }}>
        {classes.map((item) => (
          <Grid key={item.name} size={{ xs: 4, sm: 4, md: 6 }}>
            <Card sx={{ borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ position: 'relative', aspectRatio: '16 / 9' }}>
                <Photo file={item.photo} alt={`${item.name} class`} />
              </Box>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, flexGrow: 1, p: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                    <Typography variant="h5" component="h2">
                      {item.name}
                    </Typography>
                    {item.chip}
                  </Box>
                  <Typography variant="subtitle1" component="p">
                    {item.timeRange}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar src={`${import.meta.env.BASE_URL}booking-photos/${item.instructor.toLowerCase()}.jpg`} alt={item.instructor} sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}>
                    {item.instructor.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography>with {item.instructor}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {item.duration} · {item.level} · {item.room}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {item.action}
                  <Typography variant="caption">{item.note}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {onWaitlist && (
        <Alert severity="info">
          You are number {pilates.peopleOnWaitlist + 1} on the {pilates.name} waitlist. This is not a booking. If a spot opens, we email you and you choose whether to take it.{' '}
          {pilates.name} ends at {pilates.endTime} and overlaps {yoga.name}, so accepting it would replace a {yoga.name} booking.
        </Alert>
      )}
    </Box>
  );
}

export default ScheduleScreen;
