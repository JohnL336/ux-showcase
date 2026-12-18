import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import BookCover from './BookCover';
import type { ReadyBook } from './books';

// One ready book: the cover with its details underneath.
function BookCard({ book, onInstructions }: { book: ReadyBook; onInstructions: () => void }) {
  const due = book.status === 'due';

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5 }}>
      <BookCover title={book.title} author={book.author} color={book.cover} width={128} />
      <Chip
        label={due ? 'Ready · due first' : 'Ready for pickup'}
        sx={{
          mt: 1,
          bgcolor: due ? 'library.chipDueBg' : 'library.chipReadyBg',
          color: due ? 'library.accentText' : 'library.chipReadyText',
        }}
      />
      <div>
        <Typography variant="subtitle1" component="h3">
          {book.title}
        </Typography>
        <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
          {book.author}
        </Typography>
        <Typography variant="caption" color="textSecondary">
          Reservation {book.reservation}
        </Typography>
      </div>
      <div>
        <Typography variant="caption" component="div" color="textSecondary">
          Pick up from
        </Typography>
        <Typography variant="subtitle1">{book.library.name}</Typography>
        <Typography variant="caption" component="div" color="textSecondary">
          Collect by
        </Typography>
        <Typography variant="subtitle1" sx={{ color: due ? 'library.accentText' : 'text.primary' }}>
          {book.deadline}
        </Typography>
      </div>
      <Button variant={due ? 'contained' : 'outlined'} onClick={onInstructions} sx={{ mt: 'auto' }}>
        Pickup instructions
      </Button>
    </Card>
  );
}

export default BookCard;
