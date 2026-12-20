import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import { LETTER_COLORS } from './colors';
import { range } from './data';
import type { Invite, Overlap } from './data';

// Role colours: required asks for attention (warning), optional is just information.
export function Attendance({ invite }: { invite: Invite }) {
  return invite.required ? <Chip size="small" color="warning" label="Required" /> : <Chip size="small" color="info" label="Optional" />;
}

// One short sentence: what an invitation overlaps, with the overlapping time.
export function OverlapAlert({ overlaps }: { overlaps: Overlap[] }) {
  return (
    <Alert severity="error" role="note" sx={{ mt: 1 }}>
      Overlaps {new Intl.ListFormat('en-GB').format(overlaps.map((o) => `${o.title} (${range(o.start, o.end)})`))}
    </Alert>
  );
}

// The round letter that identifies an invitation everywhere on the page.
// D is Daniel's own calendar, shown with a photo.
export function Letter({ letter, size = 32 }: { letter: string; size?: number }) {
  if (letter === 'D') return <Avatar alt="" src={`${import.meta.env.BASE_URL}avatars/A4.jpg`} sx={{ width: size, height: size }} />;
  return (
    <Avatar aria-hidden sx={{ width: size, height: size, bgcolor: LETTER_COLORS[letter], fontSize: 'inherit' }}>
      {letter}
    </Avatar>
  );
}
