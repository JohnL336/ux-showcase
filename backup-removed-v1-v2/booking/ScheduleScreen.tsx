import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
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

function ScheduleScreen({ onWaitlist, yogaBooked, onToggleWaitlist, onBookYoga }: Props) {
  const spotsLeft = yogaBooked ? yoga.spotsLeft - 1 : yoga.spotsLeft;
  const classes = [
    {
      ...pilates,
      photo: 'pilates.jpg',
      chip: <SpotsChip label={`Full · ${pilates.peopleOnWaitlist} on waitlist`} />,
      action: (
        <Button variant="outlined" size="large" fullWidth onClick={onToggleWaitlist}>
          {onWaitlist ? 'Leave waitlist' : 'Join waitlist'}
        </Button>
      ),
    },
    {
      ...yoga,
      photo: 'yoga.jpg',
      chip: <SpotsChip warning label={`${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`} />,
      action: (
        <Button variant="contained" size="large" fullWidth disabled={yogaBooked} onClick={onBookYoga}>
          {yogaBooked ? 'Booked' : 'Book Yoga'}
        </Button>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%', maxWidth: 1100, mx: 'auto', py: { xs: 2, sm: 3 } }}>
      {/* Large banner with the headline over the photo */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: 4, sm: 6 },
          height: { xs: 400, sm: 440, md: 520 },
        }}
      >
        {/* The person is on the right of this photo, so a narrow phone screen keeps the right side. */}
        <Photo file="hero.jpg" alt="Inside the studio" position={{ xs: '95% center', sm: 'center' }} />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            // On a phone the headline sits low, so it does not cover the face.
            justifyContent: { xs: 'flex-end', sm: 'center' },
            pb: { xs: 6, sm: 0 },
            textAlign: 'center',
            px: 2,
            // Darkens the photo a little so the white headline stays readable.
            bgcolor: 'rgba(20, 32, 27, 0.35)',
            color: '#fff',
          }}
        >
          <Typography variant="accent" sx={{ color: 'primary.light', mb: -0.5 }}>
            unwind
          </Typography>
          <Typography variant="display">After work</Typography>
        </Box>
      </Box>

      {/* The pill button sits half over the bottom of the banner */}
      <Box sx={{ position: 'relative', textAlign: 'center', mt: -3 }}>
        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowDownwardIcon />}
          onClick={() => document.getElementById('classes')?.scrollIntoView({ behavior: 'smooth' })}
          sx={{
            bgcolor: 'primary.light',
            color: 'primary.dark',
            border: 3,
            borderColor: 'background.default',
            '&:hover': { bgcolor: '#c6dbd0' },
          }}
        >
          See the classes
        </Button>
      </Box>

      {/* Studio statement */}
      <Box sx={{ textAlign: 'center', py: { xs: 5, sm: 7 }, maxWidth: 900, mx: 'auto' }}>
        <Typography variant="accent" sx={{ color: 'primary.main' }}>
          {studio.name}
        </Typography>
        <Typography variant="statement">Pilates and yoga after your working day.</Typography>
      </Box>

      {/* Class cards */}
      <Box id="classes" sx={{ scrollMarginTop: 88 }}>
        <Typography variant="h4" component="h2" sx={{ fontSize: { xs: '1.75rem', sm: '2.5rem' } }}>
          {schedule.date} {schedule.year}
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>Class schedule · 2 classes after work</Typography>
        <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 2, mb: 3, flexWrap: 'wrap' }}>
          <Chip variant="outlined" label={schedule.timeFilter} sx={{ borderColor: 'text.primary', fontWeight: 500 }} />
          <Chip variant="outlined" label={`${studio.location} location, ${studio.address}`} />
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
          {classes.map((item) => (
            <Card key={item.name} variant="outlined" sx={{ display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ position: 'relative', aspectRatio: '4 / 3' }}>
                <Photo file={item.photo} alt={`${item.name} class`} />
                <Box
                  sx={{
                    position: 'absolute',
                    insetInline: 0,
                    bottom: 0,
                    px: 2,
                    pt: 6,
                    pb: 1.5,
                    background: 'linear-gradient(transparent, rgba(25, 45, 37, 0.8))',
                    color: '#fff',
                  }}
                >
                  {item.chip}
                  <Typography variant="h4" component="h3" sx={{ mt: 0.5 }}>
                    {item.name}
                  </Typography>
                </Box>
              </Box>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
                <Typography sx={{ fontSize: '1.375rem', fontWeight: 600 }}>
                  {item.startTime} to {item.endTime}
                </Typography>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography>with {item.instructor}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {item.duration} · {item.level} · {item.room}
                    </Typography>
                  </div>
                  {/* Instructor photo, for example priya.jpg. The initials show if the file is missing. */}
                  <Avatar
                    src={`${import.meta.env.BASE_URL}booking-photos/${item.instructor.toLowerCase()}.jpg`}
                    alt={item.instructor}
                    sx={{ width: 56, height: 56, bgcolor: 'primary.light', color: 'primary.dark' }}
                  >
                    {item.instructor.slice(0, 2).toUpperCase()}
                  </Avatar>
                </Stack>
                <Box sx={{ mt: 'auto' }}>{item.action}</Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Typography sx={{ mt: 2.5, color: 'text.secondary' }}>{schedule.membershipNote}</Typography>
        {onWaitlist && (
          <Alert severity="info" sx={{ mt: 3 }}>
            You are number {pilates.peopleOnWaitlist + 1} on the {pilates.name} waitlist. This is not a
            booking. If a spot opens, we email you and you choose whether to take it. {pilates.name} ends
            at {pilates.endTime} and overlaps {yoga.name}, so accepting it would replace a {yoga.name}{' '}
            booking.
            <Typography variant="body2" sx={{ mt: 1 }}>
              Email is not working in this prototype. Nothing will be sent.
            </Typography>
          </Alert>
        )}
      </Box>
    </Box>
  );
}

export default ScheduleScreen;
