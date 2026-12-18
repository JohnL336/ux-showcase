import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { pilates, schedule, studio, yoga } from './classData';
import Photo from './Photo';
import SpotsChip from './SpotsChip';

type Props = {
  onWaitlist: boolean;
  yogaBooked: boolean;
  onToggleWaitlist: () => void;
  onBookYoga: () => void;
};

// Frame 1: the date, then the two classes side by side. Nothing else competes with them.
function ScheduleScreen({ onWaitlist, yogaBooked, onToggleWaitlist, onBookYoga }: Props) {
  const spotsLeft = yogaBooked ? yoga.spotsLeft - 1 : yoga.spotsLeft;
  const classes = [
    {
      ...pilates,
      photo: 'pilates.jpg',
      chip: <SpotsChip full label={`Full · ${pilates.peopleOnWaitlist} on waitlist`} />,
      action: (
        <Button variant="outlined" size="large" fullWidth onClick={onToggleWaitlist}>
          {onWaitlist ? 'Leave waitlist' : 'Join waitlist'}
        </Button>
      ),
    },
    {
      ...yoga,
      photo: 'yoga.jpg',
      chip: <SpotsChip label={`${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`} />,
      action: (
        <Button variant="contained" size="large" fullWidth disabled={yogaBooked} onClick={onBookYoga}>
          {yogaBooked ? 'Booked' : 'Book Yoga'}
        </Button>
      ),
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          {schedule.date} {schedule.year}
        </Typography>
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Chip label={schedule.timeFilter} />
          <Chip label={`${studio.location} location, ${studio.address}`} />
        </Stack>
      </Box>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 4, md: 6 }} columnSpacing={{ xs: 2, md: 4 }}>
        {classes.map((item) => (
          <Grid key={item.name} size={{ xs: 4, sm: 4, md: 6 }}>
            <Card elevation={0} sx={{ borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ position: 'relative', aspectRatio: '16 / 9' }}>
                <Photo file={item.photo} alt={`${item.name} class`} />
              </Box>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, flexGrow: 1, p: 3 }}>
                {/* Header and time belong together, so they sit closer (1 unit) than the other parts (3 units). */}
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
                  {/* Instructor photo, for example priya.jpg. The initials show if the file is missing. */}
                  <Avatar
                    src={`${import.meta.env.BASE_URL}booking-photos/${item.instructor.toLowerCase()}.jpg`}
                    alt={item.instructor}
                    sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}
                  >
                    {item.instructor.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography>with {item.instructor}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {item.duration} · {item.level} · {item.room}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ mt: 'auto' }}>{item.action}</Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {onWaitlist && (
        <Alert severity="info">
          You are number {pilates.peopleOnWaitlist + 1} on the {pilates.name} waitlist. This is not a booking. If a spot opens, we email you and you choose
          whether to take it. {pilates.name} ends at {pilates.endTime} and overlaps {yoga.name}, so accepting it would replace a {yoga.name} booking.
        </Alert>
      )}
    </Box>
  );
}

export default ScheduleScreen;
