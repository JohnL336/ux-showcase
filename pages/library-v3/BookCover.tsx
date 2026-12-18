import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export type CoverColor = 'coverHobbit' | 'coverGarden' | 'coverWrinkle';

interface BookCoverProps {
  title: string;
  author: string;
  color: CoverColor;
  width: number | Record<string, number>;
}

// A drawn book cover (no picture files), made from an MUI Paper.
function BookCover({ title, author, color, width }: BookCoverProps) {
  return (
    // Hidden from screen readers: the title and author are written next to every cover.
    <Paper
      aria-hidden
      elevation={8}
      sx={(theme) => ({
        width,
        flexShrink: 0,
        aspectRatio: '2 / 3',
        borderRadius: '3px 8px 8px 3px',
        background: theme.palette.library[color],
        color: 'library.coverText',
        borderLeft: '5px solid rgba(0, 0, 0, 0.3)',
        // A fixed padding: a percentage would be measured against the wide row around the cover, not the cover.
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'center',
        overflow: 'hidden',
        containerType: 'inline-size',
      })}
    >
      <Typography sx={{ typography: 'h5', fontSize: '15cqw', lineHeight: 1.15, textTransform: 'uppercase' }}>
        {title}
      </Typography>
      <Typography sx={{ fontSize: '11cqw', lineHeight: 1.3 }}>{author}</Typography>
    </Paper>
  );
}

export default BookCover;
