import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import LockIcon from '@mui/icons-material/Lock';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ShareIcon from '@mui/icons-material/Share';
import Alert from '@mui/material/Alert';
import AvatarGroup from '@mui/material/AvatarGroup';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import { alpha } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import PersonAvatar from './PersonAvatar';
import StatusChip from './StatusChip';
import SummaryCard from './SummaryCard';
import TranscriptCard from './TranscriptCard';
import { formatDate, ME, meeting, people, personName } from './meetingData';
import type { ActionItem, Question, Status, SummaryPoint } from './meetingData';

type Props = {
  items: ActionItem[];
  summary: SummaryPoint[];
  summaryStatus: Status;
  questions: Question[];
  sharedWith: string | null;
  changedSinceShare: boolean;
  onShare: () => void;
  onViewShared: () => void;
  onEdit: (id: number) => void;
  onConfirmItem: (id: number) => void;
  onConfirmItems: (ids: number[]) => void;
  onConfirmQuestions: () => void;
  onVerifyQuestion: (id: number) => void;
  onVerifySummary: () => void;
  onSaveSummary: (points: SummaryPoint[]) => void;
  onUseSuggestion: () => void;
  onPrototype: (what: string) => void;
};

// A number shown as a badge, placed after the tab name.
// On the selected tab it is solid primary. On the other tabs it is a light tint of primary with primary text.
const count = (n: number, selected: boolean) => (
  <Badge
    badgeContent={n}
    showZero
    color="primary"
    sx={{
      '& .MuiBadge-badge': {
        position: 'static',
        transform: 'none',
        ...(selected ? {} : { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12), color: 'primary.main' }),
      },
    }}
  />
);

function ActionRow({ item, onEdit, onConfirm }: { item: ActionItem; onEdit: () => void; onConfirm: () => void }) {
  const [showSource, setShowSource] = useState(false);
  const wasReassigned = item.status === 'edited' && item.owner !== item.original.owner;

  return (
    <Box component="li" sx={{ py: 2.5, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <PersonAvatar id={item.owner} size={40} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle1" component="p">
            {item.task}
          </Typography>
          <Typography variant="body2">
            {personName(item.owner)}
            {item.owner === ME && ' (you)'} · Due {formatDate(item.due)}
          </Typography>
          {wasReassigned && (
            <Typography variant="caption" component="p">
              The AI had assigned this to {personName(item.original.owner)}
            </Typography>
          )}
          {/* Source, status and the actions sit together on one line. */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 1 }}>
            <Button aria-expanded={showSource} onClick={() => setShowSource(!showSource)} sx={{ ml: -1 }}>
              {showSource ? 'Hide source' : `Source ${item.source.time}`}
            </Button>
            <StatusChip status={item.status} />
            <Button color="secondary" onClick={onEdit} aria-label={`Edit: ${item.task}`}>
              Edit
            </Button>
            {/* Confirm stays on its own, at the right end of the line. */}
            {item.status === 'ai' && (
              <Button startIcon={<CheckIcon />} onClick={onConfirm} aria-label={`Confirm: ${item.task}`} sx={{ ml: 'auto' }}>
                Confirm
              </Button>
            )}
          </Box>
          <Collapse in={showSource} unmountOnExit>
            <Box sx={{ borderLeft: 3, borderColor: 'primary.main', pl: 2, py: 0.5, mt: 1 }}>
              <Typography variant="body2">“{item.source.quote}”</Typography>
              <Typography variant="caption">
                Transcript {item.source.time} · {personName(item.source.speaker)} · internal only
              </Typography>
            </Box>
          </Collapse>
        </Box>
      </Box>
    </Box>
  );
}

function OverviewPage(props: Props) {
  const { items, questions, sharedWith, changedSinceShare } = props;
  const [filter, setFilter] = useState<'all' | 'mine' | 'unchecked'>('all');
  const mine = items.filter((i) => i.owner === ME);
  const unchecked = items.filter((i) => i.status === 'ai');
  const shown = filter === 'mine' ? mine : filter === 'unchecked' ? unchecked : items;

  // "Confirm all" covers the AI drafts in the list you are looking at.
  const toConfirm = shown.filter((i) => i.status === 'ai').map((i) => i.id);
  const openQuestions = questions.filter((q) => q.status === 'ai').length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={1.5} columnSpacing={{ xs: 2, md: 4 }} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            {meeting.title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Typography>
              {meeting.date} · {meeting.time} · {meeting.minutes} min
            </Typography>
            <AvatarGroup max={people.length + 1} spacing={8}>
              {people.map((p) => (
                <PersonAvatar key={p.id} id={p.id} size={32} />
              ))}
            </AvatarGroup>
          </Box>
        </Grid>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }} sx={{ textAlign: { md: 'right' } }}>
          <Button variant="contained" size="large" startIcon={<ShareIcon />} onClick={props.onShare}>
            Share externally
          </Button>
        </Grid>
      </Grid>

      {sharedWith && (
        <Alert
          severity={changedSinceShare ? 'warning' : 'info'}
          action={
            <Button color="inherit" onClick={changedSinceShare ? props.onShare : props.onViewShared}>
              {changedSinceShare ? 'Review and reshare' : 'View their copy'}
            </Button>
          }
        >
          {changedSinceShare ? `You changed something after sharing. ${sharedWith} still sees the older copy.` : `Summary shared with ${sharedWith}.`}
        </Alert>
      )}

      {/* The white paper holds the main part. The side part sits on the page background. */}
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} spacing={{ xs: 2, md: 4 }}>
          <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
      <Paper elevation={0} sx={{ borderRadius: 2, p: { xs: 2.5, md: 5 } }}>
            <SummaryCard
              points={props.summary}
              status={props.summaryStatus}
              items={items}
              onVerify={props.onVerifySummary}
              onSave={props.onSaveSummary}
              onUseSuggestion={props.onUseSuggestion}
            />

            {/* Runs edge to edge: the negative margins cancel the paper's padding. */}
            <Divider sx={{ my: 5, mx: { xs: -2.5, md: -5 } }} />

            <Box component="section" aria-labelledby="actions-title">
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                <Typography variant="h6" component="h2" id="actions-title">
                  Action items
                </Typography>
                <Button startIcon={<DoneAllIcon />} disabled={toConfirm.length === 0} onClick={() => props.onConfirmItems(toConfirm)}>
                  Confirm all ({toConfirm.length})
                </Button>
              </Box>
              <Tabs value={filter} onChange={(_, next) => setFilter(next)} aria-label="Filter action items" variant="scrollable" scrollButtons="auto">
                <Tab value="all" label="All" icon={count(items.length, filter === 'all')} />
                <Tab value="mine" label="Mine" icon={count(mine.length, filter === 'mine')} />
                <Tab value="unchecked" label="Unchecked" icon={count(unchecked.length, filter === 'unchecked')} />
              </Tabs>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {shown.map((item) => (
                  <ActionRow key={item.id} item={item} onEdit={() => props.onEdit(item.id)} onConfirm={() => props.onConfirmItem(item.id)} />
                ))}
              </Box>
              {shown.length === 0 && <Typography sx={{ py: 3 }}>Nothing here.</Typography>}
            </Box>
      </Paper>
          </Grid>

          <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Box component="section" aria-labelledby="recording-title">
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Typography variant="h6" component="h2" id="recording-title">
                  Recording
                </Typography>
                <Chip color="primary" icon={<LockIcon />} label="Internal only" />
              </Box>
              {/* Video placeholder: a 16:9 frame in the main colour. No real video in this prototype. */}
              <Box
                sx={{
                  position: 'relative',
                  aspectRatio: '16 / 9',
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 1,
                  bgcolor: 'primary.dark',
                  color: 'primary.contrastText',
                }}
              >
                <IconButton
                  aria-label="Play recording (prototype only)"
                  onClick={() => props.onPrototype('Playing the recording')}
                  size="large"
                  sx={{ bgcolor: 'primary.contrastText', color: 'primary.main', '&:hover': { bgcolor: 'primary.contrastText', opacity: 0.85 } }}
                >
                  <PlayArrowIcon fontSize="large" />
                </IconButton>
                <Typography variant="body2" sx={{ position: 'absolute', left: 16, bottom: 12 }}>
                  0:00 / {meeting.minutes}:00
                </Typography>
              </Box>
            </Box>

            <Divider />

            <Box component="section" aria-labelledby="questions-title">
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant="h6" component="h2" id="questions-title">
                  Open questions
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                <Button startIcon={<DoneAllIcon />} disabled={openQuestions === 0} onClick={props.onConfirmQuestions} aria-label="Confirm all open questions">
                  Confirm all ({openQuestions})
                </Button>
              </Box>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {questions.map((q) => (
                  <Box component="li" key={q.id}>
                    <Typography sx={{ mb: 1 }}>{q.text}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                      <StatusChip status={q.status} />
                      {q.status === 'ai' && (
                        <Button startIcon={<CheckIcon />} onClick={() => props.onVerifyQuestion(q.id)} aria-label={`Confirm question: ${q.text}`}>
                          Confirm
                        </Button>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>

            <Divider />
            <TranscriptCard />
          </Grid>
        </Grid>
    </Box>
  );
}

export default OverviewPage;
