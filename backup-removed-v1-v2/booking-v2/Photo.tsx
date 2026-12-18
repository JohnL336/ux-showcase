import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// Shows a photo from the folder public/booking-photos.
// Until the file is there, it shows a soft block that says which file to add.
// "position" chooses which part stays visible when the photo has to be cropped.
type Props = { file: string; alt: string; position?: string | { xs: string; sm: string } };

function Photo({ file, alt, position }: Props) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          p: 2,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          background: (theme) =>
            `linear-gradient(160deg, ${theme.palette.primary.light}, #efece3 55%, ${theme.palette.primary.light})`,
        }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Photo: {file}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={`${import.meta.env.BASE_URL}booking-photos/${file}`}
      alt={alt}
      onError={() => setMissing(true)}
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: position }}
    />
  );
}

export default Photo;
