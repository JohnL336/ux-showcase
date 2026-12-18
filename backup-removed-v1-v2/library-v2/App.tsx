import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BookCard from './BookCard';
import BookCover from './BookCover';
import { cardNumber, readyBooks, today, waitingBook } from './books';
import type { ReadyBook } from './books';
import PickupDialog from './PickupDialog';
import { mainPaper } from '../_v2/withV2Rules';

// A number shown as a badge, placed after a heading.
const count = (n: number) => <Badge badgeContent={n} color="primary" sx={{ '& .MuiBadge-badge': { position: 'static', transform: 'none' } }} />;

function App() {
  // The book is remembered while the popup fades out, so its text does not vanish early.
  const [selected, setSelected] = useState(readyBooks[0]);
  const [open, setOpen] = useState(false);
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName('My reservations', 'City Library');

  function showInstructions(book: ReadyBook) {
    setSelected(book);
    setOpen(true);
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, gap: 2 }}>
          <Typography variant="h6" component="p" sx={{ flexGrow: 1 }}>
            City Library
          </Typography>
          <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
            {cardNumber}
          </Typography>
          <Avatar alt="Signed in as Alex" sx={{ bgcolor: 'secondary.main' }}>
            A
          </Avatar>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flex: 1, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 } }}>
        <Box sx={{ mb: 5 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Happy reading, Alex
          </Typography>
          <Typography>My reservations · Today is {today}</Typography>
        </Box>

        <Grid container columns={{ xs: 4, sm: 8, md: 12 }}>
          <Grid size={{ xs: 4, sm: 8, md: 12 }} sx={{ ...mainPaper, gap: 5, alignSelf: 'stretch' }}>
            <Box component="section" aria-labelledby="ready-title">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Typography id="ready-title" variant="h5" component="h2">
                  Ready for pickup
                </Typography>
                {count(readyBooks.length)}
              </Box>
              {/* Two books per row on wide screens: The Secret Garden sits to the right of The Hobbit. On a phone they stack. */}
              <Grid container columns={12} spacing={{ xs: 4, md: 5 }}>
                {readyBooks.map((book) => (
                  <Grid key={book.title} size={{ xs: 12, md: 6 }}>
                    <BookCard book={book} onInstructions={() => showInstructions(book)} />
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Runs edge to edge: the negative margin cancels the paper's side padding (mainPaper: xs 2.5, md 4). */}
            <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

            <Box component="section" aria-labelledby="waiting-title">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Typography id="waiting-title" variant="h6" component="h2">
                  Waiting
                </Typography>
                {count(1)}
              </Box>
              <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                <BookCover title={waitingBook.title} author={waitingBook.author} color={waitingBook.cover} width={{ xs: 96, sm: 120 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start', minWidth: 0 }}>
                  <Chip
                    label="On hold: not ready"
                    color="primary"
                    sx={{ height: 'auto', maxWidth: '100%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } }}
                  />
                  <Box>
                    <Typography variant="h6" component="h3">
                      {waitingBook.title}
                    </Typography>
                    <Typography variant="body2">{waitingBook.author}</Typography>
                    <Typography variant="body2">Reservation {waitingBook.reservation}</Typography>
                    <Typography variant="body2">Reserved {waitingBook.reserved}</Typography>
                  </Box>
                  <Typography variant="caption">
                    No pickup library or date yet. {waitingBook.queue}. We email you when it is ready.
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

        </Grid>
      </Box>

      {/* Prototype notes always sit at the very bottom. */}
      <Box component="footer" sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. Get directions does not work.
        </Typography>
      </Box>

      <PickupDialog book={selected} open={open} onClose={() => setOpen(false)} />
    </Box>
  );
}

export default App;
