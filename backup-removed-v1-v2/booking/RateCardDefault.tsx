import { Button, Card, CardContent, Checkbox, FormControlLabel, Rating, Stack, TextField, Typography } from '@mui/material';

// Default MUI style: no custom theme and no sx color, radius or font overrides.
export default function RateCardDefault() {
  return (
    <Card sx={{ width: 360 }}>
      <CardContent>
        <Stack spacing={3}>
          <div>
            <Typography variant="h5" component="h1">Rate your session</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>How was your last call?</Typography>
          </div>
          <Rating name="session-rating" defaultValue={2} />
          <TextField label="Anything to add?" placeholder="Tell us what could be better" multiline />
          <FormControlLabel control={<Checkbox />} label="Allow a follow-up from the host" />
          <Button variant="contained" fullWidth>Send rating</Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
