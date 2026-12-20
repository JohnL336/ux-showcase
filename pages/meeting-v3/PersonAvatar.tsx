import Avatar from '@mui/material/Avatar';
import type { AvatarProps } from '@mui/material/Avatar';
import { ME, people } from './meetingData';

// Initials instead of photos. You are the accent colour, everyone else is the main colour.
function PersonAvatar({ id, size = 24, sx, ...rest }: AvatarProps & { id: string; size?: number }) {
  const person = people.find((p) => p.id === id);
  const initials = person?.name.split(' ').map((part) => part[0]).join('') ?? '?';
  return (
    <Avatar
      {...rest}
      title={person?.name ?? 'Unassigned'}
      sx={[{ width: size, height: size, fontSize: size * 0.42, bgcolor: id === ME ? 'secondary.main' : 'primary.main' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {initials}
    </Avatar>
  );
}

export default PersonAvatar;
