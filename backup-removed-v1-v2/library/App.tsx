import { useState } from 'react';
import ArrowOutward from '@mui/icons-material/ArrowOutward';
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import HourglassEmpty from '@mui/icons-material/HourglassEmpty';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import Search from '@mui/icons-material/Search';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputBase from '@mui/material/InputBase';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import type { SxProps } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import BookCard from './BookCard';
import BookCover from './BookCover';
import { cardNumber, readyBooks, today, waitingBook, type ReadyBook } from './books';
import PickupDialog from './PickupDialog';
import SidePanel from './SidePanel';

// The side menu jumps to parts of this page.
const sections = [
  { id: 'top', label: 'Home', Icon: HomeOutlined },
  { id: 'ready', label: 'Ready for pickup', Icon: AutoStoriesOutlined },
  { id: 'waiting', label: 'Waiting', Icon: HourglassEmpty },
  { id: 'week', label: 'Pickup week', Icon: CalendarMonthOutlined },
  { id: 'libraries', label: 'Your libraries', Icon: PlaceOutlined },
];

function Account({ sx }: { sx: SxProps }) {
  return (
    <Stack direction="row" spacing={1.5} sx={[{ alignItems: 'center', justifyContent: 'flex-end' }, ...[sx].flat()]}>
      <Avatar sx={{ bgcolor: 'primary.main' }}>A</Avatar>
      <div>
        <Typography variant="body2">
          Signed in as <strong>Alex</strong>
        </Typography>
        <Typography variant="caption" color="textSecondary">
          City Library &middot; {cardNumber}
        </Typography>
      </div>
    </Stack>
  );
}

function App() {
  // The book is remembered while the popup fades out, so its text does not vanish early.
  const [selected, setSelected] = useState(readyBooks[0]);
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('top');
  const [query, setQuery] = useState('');

  const matches = (book: { title: string; author: string }) =>
    `${book.title} ${book.author}`.toLowerCase().includes(query.trim().toLowerCase());
  const shownReady = readyBooks.filter(matches);
  const next = readyBooks[0];

  function showInstructions(book: ReadyBook) {
    setSelected(book);
    setOpen(true);
  }

  function jumpTo(id: string) {
    setSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <Box id="top" sx={{ minHeight: '100vh', p: { xs: 0, md: 4 } }}>
      {/* The soft frame around the whole app, as in the reference. */}
      <Paper
        elevation={0}
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          p: { xs: 0, md: 1.25 },
          bgcolor: 'library.frame',
          borderRadius: { xs: 0, md: 3 },
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '88px minmax(0, 1fr)', lg: '88px minmax(0, 1fr) 400px' },
            bgcolor: 'library.shell',
            borderRadius: { xs: 0, md: 2 },
          }}
        >
          {/* Side menu: a column on wide screens, a bar fixed to the bottom on phones. */}
          <Box
            component="nav"
            aria-label="Page sections"
            sx={{
              gridRow: { md: '1 / span 2', lg: 'auto' },
              position: { xs: 'fixed', md: 'static' },
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 'appBar',
              bgcolor: 'library.shell',
              borderTop: { xs: 1, md: 0 },
              borderColor: { xs: 'divider' },
              borderRadius: { md: 2 },
              py: { xs: 1, md: 3 },
            }}
          >
            <Stack
              direction={{ xs: 'row', md: 'column' }}
              spacing={{ md: 2 }}
              sx={{ alignItems: 'center', justifyContent: 'space-around', position: { md: 'sticky' }, top: 24 }}
            >
              {sections.map(({ id, label, Icon }) => (
                <Tooltip key={id} title={label} placement="right">
                  <IconButton
                    aria-label={label}
                    aria-current={section === id ? 'true' : undefined}
                    onClick={() => jumpTo(id)}
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: section === id ? 'secondary.main' : 'transparent',
                      color: section === id ? 'secondary.contrastText' : 'text.primary',
                      '&:hover': { bgcolor: section === id ? 'secondary.main' : 'action.hover' },
                    }}
                  >
                    <Icon />
                  </IconButton>
                </Tooltip>
              ))}
            </Stack>
          </Box>

          <Box component="main" sx={{ p: { xs: 2.5, sm: 4 }, borderLeft: { md: 1 }, borderColor: { md: 'divider' } }}>
            {/* Below wide screens the right panel moves down, so the account stays at the top here. */}
            <Account sx={{ display: { xs: 'flex', lg: 'none' }, mb: 2 }} />
            <InputBase
              fullWidth
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your books by title or author"
              inputProps={{ 'aria-label': 'Search your books' }}
              startAdornment={
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              }
              sx={{ typography: 'body2', minHeight: 44, mb: 3 }}
            />

            <Typography variant="h1">Happy reading, Alex</Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              My reservations · Today is {today}
            </Typography>
            <Typography sx={{ mt: 2, maxWidth: 460 }}>
              <strong>Next deadline: The Hobbit, tomorrow (Friday 11 December) at 6 p.m., Central Library.</strong> Bring
              your library card to collect any book. A book not collected in time goes to the next reader.
            </Typography>
            <Button variant="contained" endIcon={<ArrowOutward />} onClick={() => showInstructions(next)} sx={{ mt: 3 }}>
              Collect {next.title}
            </Button>

            <Box component="section" id="ready" aria-labelledby="ready-title" sx={{ mt: 5 }}>
              <Typography id="ready-title" variant="h2">
                Ready for pickup (2)
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                Earliest deadline first. The books are at two different libraries.
              </Typography>
              {shownReady.length > 0 ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 3 }}>
                  {shownReady.map((book) => (
                    <BookCard key={book.title} book={book} onInstructions={() => showInstructions(book)} />
                  ))}
                </Box>
              ) : (
                <Typography>No ready book matches your search.</Typography>
              )}
            </Box>

            <Box component="section" id="waiting" aria-labelledby="waiting-title" sx={{ mt: 5 }}>
              <Typography id="waiting-title" variant="h2" sx={{ mb: 2 }}>
                Waiting (1)
              </Typography>
              {matches(waitingBook) ? (
                <Card sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                  <BookCover title={waitingBook.title} author={waitingBook.author} color={waitingBook.cover} width={72} />
                  <div>
                    <Typography variant="subtitle1" component="h3">
                      {waitingBook.title}
                    </Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      {waitingBook.author}
                    </Typography>
                    <Typography variant="caption" component="div" color="textSecondary">
                      Reservation {waitingBook.reservation} · reserved {waitingBook.reserved}
                    </Typography>
                    <Chip label="On hold: not ready" sx={{ my: 1, bgcolor: 'library.chipHoldBg' }} />
                    <Typography variant="body2">
                      Pick up from: <strong>Not confirmed yet</strong>
                      <br />
                      Pickup date: <strong>No pickup date yet</strong>
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {waitingBook.queue}. We email you when it is ready.
                    </Typography>
                  </div>
                </Card>
              ) : (
                <Typography>No waiting book matches your search.</Typography>
              )}
            </Box>
          </Box>

          {/* Right panel; it moves below the main part on narrower screens. */}
          <Box
            component="aside"
            sx={{
              bgcolor: 'library.panel',
              borderRadius: { md: '0 0 16px 0', lg: '0 16px 16px 0' },
              p: { xs: 2.5, sm: 4 },
              // Room for the phone's bottom menu.
              pb: { xs: 12, md: 4 },
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
            }}
          >
            <Account sx={{ display: { xs: 'none', lg: 'flex' } }} />

            <Stack direction="row" spacing={3} sx={{ alignItems: 'center' }}>
              <BookCover title={next.title} author={next.author} color={next.cover} width={{ xs: 120, sm: 150 }} />
              <div>
                <Typography variant="h3" component="p">
                  {next.title}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1.5, color: 'library.accentText', fontWeight: 600 }}>
                  Due first: Friday, 6 p.m.
                </Typography>
                <Typography variant="body2" sx={{ mt: 1.5 }}>
                  – {next.author}
                </Typography>
              </div>
            </Stack>

            <SidePanel />
          </Box>
        </Box>
      </Paper>

      <PickupDialog book={selected} open={open} onClose={() => setOpen(false)} />
    </Box>
  );
}

export default App;
