import { useEffect, useState } from 'react';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { TOPICS, briefUrl, isReady, label, previewUrl, prototypeUrl, topic } from './showcase';
import { allTasks } from './taskList';
import type { Task } from './taskList';
import { INK, LIME, PAPER } from './theme';

// Three prototype pictures fanned out beside the headline (wide screens only).
// These are pieces that are open (have a V3), so the pictures are not greyed out.
const HERO = ['coworking', 'booking', 'returns'];
const FAN = [
  { top: 0, left: '14%', rotate: '5deg' },
  { top: 110, left: 0, rotate: '-4deg' },
  { top: 232, left: '18%', rotate: '2deg' },
];

function Hero() {
  const shown = HERO.map((id) => allTasks.find((task) => task.id === id)).filter((task) => task !== undefined);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
      <Grid container spacing={6} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Typography variant="overline" color="secondary">UX / UI design practice</Typography>
          <Typography variant="h1" sx={{ mt: 1, mb: 3 }}>
            Everyday problems,{' '}
            <Box component="span" sx={{ bgcolor: LIME, px: 1, boxDecorationBreak: 'clone' }}>
              designed clearly.
            </Box>
          </Typography>
          <Typography variant="h6" component="p" color="text.secondary" sx={{ fontWeight: 400, maxWidth: 520, mb: 4 }}>
            Clickable prototypes for bookings, payments, permissions and more. Each one starts from a written brief.
          </Typography>
          <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.5, mb: 5 }}>
            <Button variant="contained" size="large" href="#work" endIcon={<ArrowDownwardIcon />}>
              Explore the work
            </Button>
            <Button variant="outlined" size="large" href="#index">All links</Button>
          </Stack>
          <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: { xs: 3, sm: 6 } }}>
            {[
              [allTasks.length, 'prototypes'],
              [TOPICS.length, 'topics'],
            ].map(([count, name]) => (
              <Box key={name}>
                <Typography variant="h3" component="p">{count}</Typography>
                <Typography variant="body2" color="text.secondary">{name}</Typography>
              </Box>
            ))}
          </Stack>
        </Grid>
        <Grid size={{ md: 5 }} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Box sx={{ position: 'relative', height: 480 }}>
            {shown.map((task, index) => (
              <Card
                key={task.id}
                sx={{
                  position: 'absolute',
                  width: '82%',
                  top: FAN[index].top,
                  left: FAN[index].left,
                  transform: `rotate(${FAN[index].rotate})`,
                  transition: 'transform .25s',
                  border: `2px solid ${INK}`,
                  boxShadow: `8px 8px 0 ${INK}`,
                  '&:hover, &:focus-within': { transform: 'rotate(0deg) scale(1.04)', zIndex: 2 },
                }}
              >
                <CardActionArea
                  {...(isReady(task) ? { href: prototypeUrl(task.solution.page) } : { disabled: true })}
                  aria-label={isReady(task) ? `View prototype: ${task.title}` : `${task.title} (not available yet)`}
                  sx={{ '&.Mui-disabled': { opacity: 1 } }}
                >
                  <CardMedia component="img" image={previewUrl(task)} alt="" sx={{ aspectRatio: '16 / 10', ...(!isReady(task) && { filter: 'grayscale(1)', opacity: 0.45 }) }} />
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}

function Project({ task }: { task: Task }) {
  const ready = isReady(task);
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform .2s, box-shadow .2s',
        // Pieces without a V3 yet look the same, but grey and without the hover lift.
        ...(ready
          ? { '&:hover': { transform: 'translateY(-4px)', boxShadow: `6px 6px 0 ${INK}`, borderColor: INK } }
          : { '& .MuiCardMedia-root, & .MuiTypography-root, & .MuiChip-root': { filter: 'grayscale(1)', opacity: 0.55 } }),
      }}
    >
      <CardActionArea
        {...(ready ? { href: prototypeUrl(task.solution.page) } : { disabled: true })}
        aria-label={ready ? `View prototype: ${task.title}` : `${task.title} (not available yet)`}
        sx={{ '&.Mui-disabled': { opacity: 1 } }}
      >
        <CardMedia
          component="img"
          image={previewUrl(task)}
          alt=""
          loading="lazy"
          sx={{ aspectRatio: '16 / 10', objectPosition: 'top', borderBottom: 1, borderColor: 'divider' }}
        />
      </CardActionArea>
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" useFlexGap sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
          <Typography variant="overline" color="text.secondary">{label(task)}</Typography>
          <Chip label={topic(task)} size="small" variant="outlined" />
        </Stack>
        <Typography variant="h5" component="h3" sx={{ mb: 1 }}>{task.title}</Typography>
        <Typography variant="body2" color="text.secondary">{task.summary}</Typography>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" href={ready ? prototypeUrl(task.solution.page) : undefined} disabled={!ready} endIcon={<ArrowOutwardIcon />}>
          Prototype
        </Button>
        <Button variant="outlined" href={briefUrl(task)} sx={{ m: '0 !important' }}>Read brief</Button>
      </CardActions>
    </Card>
  );
}

function Work() {
  const [selected, setSelected] = useState('All work');
  const match = (task: Task) => selected === 'All work' || topic(task) === selected;

  return (
    <Container id="work" maxWidth="lg" sx={{ pb: { xs: 6, md: 10 }, scrollMarginTop: 80 }}>
      <Stack direction="row" useFlexGap role="group" aria-label="Filter by topic" sx={{ flexWrap: 'wrap', gap: 1, mb: 5 }}>
        {['All work', ...TOPICS].map((name) => (
          <Chip
            key={name}
            label={name}
            aria-pressed={selected === name}
            color={selected === name ? 'primary' : 'default'}
            variant={selected === name ? 'filled' : 'outlined'}
            onClick={() => setSelected(name)}
            sx={{ height: 40, borderRadius: 999, px: 0.5 }}
          />
        ))}
      </Stack>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'baseline', columnGap: 2, mb: 3 }}>
        <Typography variant="h2">Work</Typography>
        <Typography color="text.secondary">Oldest first</Typography>
      </Stack>
      <Grid container spacing={3}>
        {allTasks.filter(match).map((task) => (
          <Grid key={task.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Project task={task} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

// A compact list with both direct links for every task.
function Index() {
  const outline = { color: PAPER, borderColor: 'rgba(243,241,234,0.4)', '&:hover': { borderColor: PAPER } };

  return (
    <Box id="index" component="section" sx={{ bgcolor: INK, color: PAPER, py: { xs: 6, md: 9 }, scrollMarginTop: 56 }}>
      <Container maxWidth="lg">
        <Typography variant="h2" sx={{ mb: 3 }}>Index</Typography>
        <List disablePadding>
          {allTasks.map((task) => (
            <ListItem
              key={task.id}
              disableGutters
              sx={{
                borderTop: '1px solid rgba(243,241,234,0.18)',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: { xs: 1, sm: 3 },
                py: 2,
              }}
            >
              <Typography variant="overline" sx={{ color: LIME, width: 76, flexShrink: 0 }}>{label(task)}</Typography>
              <Typography variant="h6" component="h3" sx={{ flexGrow: 1 }}>{task.title}</Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" color="inherit" href={briefUrl(task)} sx={outline}>
                  Brief
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  href={isReady(task) ? prototypeUrl(task.solution.page) : undefined}
                  disabled={!isReady(task)}
                  aria-label={isReady(task) ? `View prototype: ${task.title}` : `${task.title} (not available yet)`}
                  sx={{ bgcolor: LIME, color: INK, '&:hover': { bgcolor: '#c4e834' }, '&.Mui-disabled': { bgcolor: 'rgba(243,241,234,0.12)', color: 'rgba(243,241,234,0.4)' } }}
                >
                  Prototype
                </Button>
              </Stack>
            </ListItem>
          ))}
        </List>
      </Container>
    </Box>
  );
}

export default function StartPage() {
  // The page is drawn after loading, so jump to #work or #index by hand.
  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
    document.title = 'UX Showcase';
  }, []);

  return (
    <>
      <Hero />
      <Work />
      <Index />
    </>
  );
}
