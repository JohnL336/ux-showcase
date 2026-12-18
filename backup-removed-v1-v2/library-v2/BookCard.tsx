import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import BookCover from './BookCover';
import type { ReadyBook } from './books';

// One ready book: the cover on the left; the chips, what and where on the right. No box around it.
function BookCard({ book, onInstructions }: { book: ReadyBook; onInstructions: () => void }) {
  const due = book.status === 'due';
  // The deadline chip has the same role colour as the status chip: warning (collect first) or success (ready).
  const role = due ? 'warning' : 'success';
  // A chip may wrap onto two lines on a narrow phone instead of running off the screen.
  const wrapChip = { height: 'auto', maxWidth: '100%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } };

  return (
    <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
      <BookCover title={book.title} author={book.author} color={book.cover} width={{ xs: 96, sm: 120 }} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start', minWidth: 0 }}>
        {/* The status and the deadline are one chip. */}
        <Chip label={`${due ? 'Collect first' : 'Ready for pickup'} · By ${book.deadlineShort}`} color={role} sx={wrapChip} />
        <Box>
          <Typography variant="h6" component="h3">
            {book.title}
          </Typography>
          {/* One line each, in the same text style: the author, the reservation and the library. */}
          <Typography variant="body2">{book.author}</Typography>
          <Typography variant="body2">Reservation {book.reservation}</Typography>
          <Typography variant="body2">{book.library.name}</Typography>
        </Box>
        <Button variant="contained" onClick={onInstructions}>
          Pickup instructions
        </Button>
      </Box>
    </Box>
  );
}

export default BookCard;
