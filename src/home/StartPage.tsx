import { useState } from 'react';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Task } from './taskList';
import { TOPICS, briefUrl, label, previewUrl, readyTasks, topic } from './showcase';
import { INK, LIME } from './theme';

// Mobbin references: Koto "Our work" (sidebar + tile grid), baked.design "Case studies" (filter chips with counts,
// "Surprise me", title and one line under each tile), Taxi Studio (quiet grid, caption under the picture).
// Every piece opens through its brief page, which then leads to the prototype.
const BASE = import.meta.env.BASE_URL;

function Tile({ task }: { task: Task }) {
  return (
    <Box component="article" sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box
        component="a"
        href={briefUrl(task)}
        aria-label={`Open: ${task.title}`}
        sx={{
          display: 'block',
          borderRadius: 4,
          overflow: 'hidden',
          lineHeight: 0,
          transition: 'transform .2s',
          '&:hover': { transform: 'translateY(-4px)' },
          '&:focus-visible': { outline: `3px solid ${INK}`, outlineOffset: 3 },
        }}
      >
        <Box component="img" src={previewUrl(task)} alt="" sx={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }} />
      </Box>
      <Box>
        <Typography variant="overline" color="text.secondary" component="p">
          {label(task)} · {topic(task)}
        </Typography>
        <Typography variant="h6" component="h2">
          {task.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {task.summary}
        </Typography>
      </Box>
      <Box>
        <Button variant="contained" size="small" href={briefUrl(task)} endIcon={<ArrowForwardIcon />}>
          Open
        </Button>
      </Box>
    </Box>
  );
}

// Only the finished pieces are listed for now; the others are hidden until their V3 is done.
const open = readyTasks;
const counts = Object.fromEntries(
  ['All', ...TOPICS].map((t) => [t, t === 'All' ? open.length : open.filter((x) => topic(x) === t).length]),
);

export default function StartPage() {
  const [filter, setFilter] = useState('All');
  const shown = open.filter((task) => filter === 'All' || topic(task) === filter);

  const surprise = () => {
    const pick = open[Math.floor(Math.random() * open.length)];
    window.location.href = briefUrl(pick);
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, minHeight: '100vh' }}>
      <Box
        component="header"
        sx={{
          p: { xs: 2.5, md: 4 },
          position: { md: 'sticky' },
          top: 0,
          alignSelf: 'start',
          height: { md: '100vh' },
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          borderRight: { md: 1 },
          borderColor: 'divider',
        }}
      >
        <Link href={BASE} underline="none" color="text.primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 18, height: 18, borderRadius: '50%', bgcolor: LIME, border: `2px solid ${INK}` }} />
          <Typography variant="h6" component="span">UX Showcase</Typography>
        </Link>

        <Box>
          <Typography variant="h3" component="h1">
            Everyday problems, designed clearly.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5 }}>
            Clickable prototypes for bookings, payments and more. Each starts from a written brief.
          </Typography>
        </Box>

        <Box component="nav" aria-label="Filter by topic">
          <Typography variant="overline" color="text.secondary">Topic</Typography>
          <Stack direction={{ xs: 'row', md: 'column' }} sx={{ flexWrap: 'wrap', gap: 1, mt: 1, alignItems: { md: 'flex-start' } }}>
            {['All', ...TOPICS].map((t) => (
              <Chip
                key={t}
                component="button"
                label={`${t} ${counts[t]}`}
                aria-pressed={filter === t}
                onClick={() => setFilter(t)}
                sx={{
                  cursor: 'pointer',
                  bgcolor: filter === t ? INK : 'transparent',
                  color: filter === t ? '#fff' : INK,
                  border: 1,
                  borderColor: filter === t ? INK : 'divider',
                  '&:hover': { bgcolor: filter === t ? INK : 'rgba(20,20,20,0.06)' },
                }}
              />
            ))}
          </Stack>
        </Box>

        <Box sx={{ mt: { md: 'auto' } }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {open.length} prototypes are open. More are coming.
          </Typography>
          <Button variant="contained" startIcon={<ShuffleIcon />} onClick={surprise}>
            Surprise me
          </Button>
        </Box>
      </Box>

      <Box component="main" sx={{ p: { xs: 2.5, md: 5 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: { xs: 5, md: 6 }, columnGap: { md: 4 } }}>
          {shown.map((task) => (
            <Tile key={task.id} task={task} />
          ))}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 8 }}>
          Concept prototypes built with MUI. People, companies and data in them are invented, and nothing is really booked,
          paid or sent.
        </Typography>
      </Box>
    </Box>
  );
}