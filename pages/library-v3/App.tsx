import { useState } from 'react';
import BadgeIcon from '@mui/icons-material/Badge';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import EventIcon from '@mui/icons-material/Event';
import PlaceIcon from '@mui/icons-material/Place';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Snackbar from '@mui/material/Snackbar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';
import BookCover from './BookCover';
import { cardNumber, readyBooks, today, waitingBook } from './books';
import type { ReadyBook } from './books';
import PickupDrawer from './PickupDrawer';

// A number shown as a badge, placed after a heading.
const count = (n: number) => <Badge badgeContent={n} color="primary" sx={{ '& .MuiBadge-badge': { position: 'static', transform: 'none' } }} />;

// A small line with an icon: where, when, what to bring.
function Fact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
      <Box aria-hidden sx={{ color: 'primary.main', display: 'flex', pt: '2px' }}>
        {icon}
      </Box>
      <Typography component="div">{children}</Typography>
    </Box>
  );
}

// One chunk of information: a small label with an icon, the value under it, and a line above (the first chunks share the top line of the grid).
function Chunk({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
      <Divider sx={{ mb: 1.5 }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
        <Box aria-hidden sx={{ display: 'flex', '& svg': { fontSize: 18 } }}>
          {icon}
        </Box>
        <Typography variant="caption">{label}</Typography>
      </Box>
      <Typography variant="body2" component="div" sx={{ pb: 1.5 }}>
        {children}
      </Typography>
    </Box>
  );
}

function App() {
  // The book is remembered while the drawer slides out, so its text does not vanish early.
  const [selected, setSelected] = useState(readyBooks[0]);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName('My reservations', 'City Library');

  const first = readyBooks.find((b) => b.status === 'due') ?? readyBooks[0];
  const others = readyBooks.filter((b) => b !== first);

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

      <Box component="main" data-grid-sm="3" sx={{ flex: 1, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 } }}>
        <Box sx={{ mb: 5 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            My reservations
          </Typography>
          <Typography>Today is {today}. You have 2 books to collect and 1 waiting.</Typography>
        </Box>

        <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
          <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
            {/* 1. The book to collect first, big, with everything needed to go. */}
            <Box component="section" aria-labelledby="first-title">
              <Typography id="first-title" variant="h6" component="h2" sx={{ mb: 3 }}>
                Collect this first
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: 'flex-start',
                  gap: 3,
                  p: { xs: 2.5, md: 3 },
                  borderRadius: 1,
                  bgcolor: (t) => alpha(t.palette.success.main, 0.08),
                  '& .MuiDivider-root': { borderColor: (t) => alpha(t.palette.success.dark, 0.3) },
                }}
              >
                <BookCover title={first.title} author={first.author} color={first.cover} width={{ xs: 96, sm: 120 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start', minWidth: 0, flex: 1 }}>
                  {/* A text-only chip: the same type as a chip, no background. */}
                  <Chip color="success" label={`Collect first · By ${first.deadlineShort}`} sx={{ bgcolor: 'transparent', '&:hover': { bgcolor: 'transparent' }, ml: -1.5 }} />
                  <Box>
                    <Typography variant="h5" component="h3">
                      {first.title}
                    </Typography>
                    <Typography variant="body2">{first.author}</Typography>
                  </Box>
                  {/* Each kind of information is its own chunk, with a line between the chunks. */}
                  <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, columnGap: 3 }}>
                    <Chunk label="Collect by" icon={<EventIcon />}>
                      <b>{first.deadline}</b>
                    </Chunk>
                    <Chunk label="Pickup point" icon={<PlaceIcon />}>
                      <b>{first.library.name}</b>
                      <br />
                      {first.library.address}
                    </Chunk>
                    <Chunk label="Reservation" icon={<ConfirmationNumberIcon />}>
                      {first.reservation}
                    </Chunk>
                    <Chunk label="Bring" icon={<BadgeIcon />}>
                      Your library card
                    </Chunk>
                  </Box>
                  <Button variant="contained" size="large" onClick={() => showInstructions(first)}>
                    Pickup instructions
                  </Button>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

            {/* 2. The other ready books, after the first, in order of deadline. */}
            <Box component="section" aria-labelledby="ready-title">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Typography id="ready-title" variant="h6" component="h2">
                  Also ready for pickup
                </Typography>
                {count(others.length)}
              </Box>
              {others.map((book) => (
                <Box key={book.title} sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                  <BookCover title={book.title} author={book.author} color={book.cover} width={{ xs: 96, sm: 120 }} />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start', minWidth: 0 }}>
                    <Chip color="success" label={`Ready for pickup · By ${book.deadlineShort}`} sx={{ height: 'auto', maxWidth: '100%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } }} />
                    <Box>
                      <Typography variant="h6" component="h3">
                        {book.title}
                      </Typography>
                      <Typography variant="body2">{book.author}</Typography>
                    </Box>
                    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, columnGap: 3 }}>
                      <Chunk label="Pickup point" icon={<PlaceIcon />}>
                        <b>{book.library.name}</b>
                        <br />
                        {book.library.address}
                      </Chunk>
                      <Chunk label="Reservation" icon={<ConfirmationNumberIcon />}>
                        {book.reservation}
                      </Chunk>
                    </Box>
                    <Button color="primary" variant="outlined" onClick={() => showInstructions(book)}>
                      Pickup instructions
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>

            <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

            {/* 3. Books that are not ready: a different look and no action, so nobody walks to the library for them. */}
            <Box component="section" aria-labelledby="waiting-title">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Typography id="waiting-title" variant="h6" component="h2">
                  Waiting
                </Typography>
                {count(1)}
              </Box>
              <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                <Box sx={{ display: 'flex' }}>
                  <BookCover title={waitingBook.title} author={waitingBook.author} color={waitingBook.cover} width={{ xs: 96, sm: 120 }} />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start', minWidth: 0 }}>
                  <Chip label="On hold: not ready" color="primary" sx={{ height: 'auto', maxWidth: '100%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } }} />
                  <Box>
                    <Typography variant="h6" component="h3">
                      {waitingBook.title}
                    </Typography>
                    <Typography variant="body2">{waitingBook.author}</Typography>
                  </Box>
                  <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, columnGap: 3 }}>
                    <Chunk label="Pickup point" icon={<PlaceIcon />}>
                      Not confirmed yet
                    </Chunk>
                    <Chunk label="Reservation" icon={<ConfirmationNumberIcon />}>
                      {waitingBook.reservation}
                      <br />
                      Reserved {waitingBook.reserved}
                    </Chunk>
                  </Box>
                  <Typography variant="caption">No pickup library or date yet. {waitingBook.queue}. We email you when it is ready.</Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* The narrow column only reports: what to bring and the two places, side by side with the list. */}
          <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
            <Box component="section" aria-label="Before you go" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
              <Typography variant="h6" component="h2">
                Before you go
              </Typography>
              <Fact icon={<BadgeIcon />}>
                <b>Bring your library card.</b> You need it to collect any book.
              </Fact>
              <Divider />
              <Typography variant="subtitle1" component="h3">
                Your two libraries
              </Typography>
              {readyBooks.map((book) => (
                <Fact key={book.library.name} icon={<PlaceIcon />}>
                  <b>{book.library.name}</b>
                  <br />
                  {book.library.address}
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {book.title}: by {book.deadlineShort}
                  </Typography>
                </Fact>
              ))}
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

      <PickupDrawer book={selected} open={open} onClose={() => setOpen(false)} onDirections={() => setNotice('Get directions: not part of this prototype.')} />
      <Snackbar open={notice !== ''} message={notice} autoHideDuration={5000} onClose={(_, reason) => reason !== 'clickaway' && setNotice('')} />
    </Box>
  );
}

export default App;
