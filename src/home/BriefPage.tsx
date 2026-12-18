import { useEffect } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { guides } from './guides';
import { BASE, briefUrl, label, previewUrl, readyTasks, topic, v3Url } from './showcase';
import type { Task } from './taskList';
import TaskText from './TaskText';
import { INK, LIME } from './theme';

// Same layout as the start page: a side panel that stays in view, and the content on the right.
// Mobbin references: Glide and Zendesk customer-story pages (title and one line on the left, big picture on the right).
export default function BriefPage({ task }: { task: Task }) {
  const at = readyTasks.indexOf(task);
  const previous = readyTasks[at - 1];
  const next = readyTasks[at + 1];
  const prototype = v3Url(task);

  useEffect(() => {
    document.title = `${task.title} · UX Showcase`;
  }, [task]);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '360px 1fr' }, minHeight: '100vh' }}>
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

        <Button href={BASE} color="inherit" startIcon={<ArrowBackIcon />} sx={{ alignSelf: 'flex-start', ml: -2 }}>
          All work
        </Button>

        <Box>
          <Typography variant="overline" color="text.secondary" component="p">
            {label(task)} · {topic(task)}
          </Typography>
          <Typography variant="h3" component="h1" sx={{ mt: 0.5 }}>{task.title}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5 }}>{task.summary}</Typography>
        </Box>

        <Button variant="contained" size="large" href={prototype} endIcon={<ArrowOutwardIcon />} sx={{ alignSelf: 'flex-start' }}>
          Open prototype
        </Button>

        <Stack direction="row" sx={{ mt: { md: 'auto' }, justifyContent: 'space-between', gap: 1 }} component="nav" aria-label="Other briefs">
          {previous ? (
            <Button variant="outlined" color="inherit" size="small" href={briefUrl(previous)} startIcon={<ArrowBackIcon />}>
              Previous
            </Button>
          ) : <span />}
          {next && (
            <Button variant="outlined" color="inherit" size="small" href={briefUrl(next)} endIcon={<ArrowForwardIcon />}>
              Next
            </Button>
          )}
        </Stack>
      </Box>

      <Box component="main" sx={{ p: { xs: 2.5, md: 5 }, maxWidth: 880 }}>
        <Box
          component="a"
          href={prototype}
          aria-label={`Open prototype: ${task.title}`}
          sx={{
            display: 'block',
            borderRadius: 4,
            overflow: 'hidden',
            lineHeight: 0,
            mb: 5,
            '&:focus-visible': { outline: `3px solid ${INK}`, outlineOffset: 3 },
          }}
        >
          <Box component="img" src={previewUrl(task)} alt="" sx={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }} />
        </Box>

        <Typography variant="overline" color="text.secondary" component="h2">The brief</Typography>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {task.parts.map((part, index) => (
            <Paper key={index} elevation={0} sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 4 }}>
              {part.heading && <Typography variant="h6" component="h3" sx={{ mb: 2 }}>{part.heading}</Typography>}
              <TaskText part={part} />
            </Paper>
          ))}
        </Stack>

        {guides[task.id] && (
          <Paper elevation={0} sx={{ mt: 2, p: { xs: 2.5, sm: 4 }, borderRadius: 4, bgcolor: INK, color: '#fff' }}>
            <Typography variant="h6" component="h2" sx={{ mb: 1 }}>How to use the prototype</Typography>
            <List disablePadding sx={{ mb: 2.5 }}>
              {guides[task.id].map((step, index) => (
                <ListItem key={step} disableGutters sx={{ alignItems: 'flex-start', gap: 2 }}>
                  <Avatar sx={{ width: 28, height: 28, fontSize: 14, fontWeight: 700, bgcolor: LIME, color: INK }}>
                    {index + 1}
                  </Avatar>
                  <Typography sx={{ pt: '2px' }}>{step}</Typography>
                </ListItem>
              ))}
            </List>
            <Button
              variant="contained"
              href={prototype}
              endIcon={<ArrowOutwardIcon />}
              sx={{ bgcolor: LIME, color: INK, '&:hover': { bgcolor: '#c4e834' } }}
            >
              Open prototype
            </Button>
          </Paper>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mt: 8 }}>
          Concept prototypes built with MUI. People, companies and data in them are invented, and nothing is really
          booked, paid or sent.
        </Typography>
      </Box>
    </Box>
  );
}
