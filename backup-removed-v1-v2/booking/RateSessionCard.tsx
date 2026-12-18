import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

function RateSessionCard() {
  return (
    <Card sx={{ width: 360, maxWidth: '100%' }}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Stack spacing={3} sx={{ alignItems: 'flex-start' }}>
          <div>
            <Typography variant="h5" component="h2" gutterBottom>
              Rate your session
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              How was your last call?
            </Typography>
          </div>
          <Rating name="session-rating" defaultValue={1} />
          <TextField
            label="Anything to add?"
            placeholder="Tell us what could be better"
            multiline
            minRows={2}
            fullWidth
          />
          <FormControlLabel control={<Checkbox />} label="Allow a follow-up from the host" />
          <Button variant="contained" fullWidth>
            Send rating
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default RateSessionCard;
