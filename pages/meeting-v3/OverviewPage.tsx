import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import LockIcon from '@mui/icons-material/Lock';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import Alert from '@mui/material/Alert';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import PersonAvatar from './PersonAvatar';
import StatusChip from './StatusChip';
import SummaryCard from './SummaryCard';
import TranscriptCard from './TranscriptCard';
import { formatDate, ME, meeting, people, personName } from './meetingData';
import type { ActionItem, Question, Status, SummaryPoint } from './meetingData';
import { stalePoint } from './meetingLogic';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from './sidePaper';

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

function ActionRow({ item, onEdit, onConfirm }: { item: ActionItem; onEdit: () => void; onConfirm: () => void }) {
  const [showSource, setShowSource] = useState(false);
  const wasReassigned = item.status === 'edited' && item.owner !== item.original.owner;
  const mine = item.owner === ME;

  return (
    <Box component="li" sx={{ py: 3, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <PersonAvatar id={item.owner} size={40} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle1" component="p">
            {item.task}
          </Typography>
          <Typography variant="body2">
            {personName(item.owner)}
            {mine && ' (you)'} · Due {formatDate(item.due)}
          </Typography>
          {wasReassigned && (
            <Typography variant="caption" component="p">
              The AI had assigned this to {personName(item.original.owner)}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
            <StatusChip status={item.status} />
            <Button aria-expanded={showSource} onClick={() => setShowSource(!showSource)}>
              {showSource ? 'Hide source' : `Heard at ${item.source.time}`}
            </Button>
            <Button onClick={onEdit} aria-label={`${mine ? 'Not yours? Reassign' : 'Edit'}: ${item.task}`}>
              {mine ? 'Not yours?' : 'Edit'}
            </Button>
            {item.status === 'ai' && (
              <Button variant="outlined" startIcon={<CheckIcon />} onClick={onConfirm} aria-label={`Confirm: ${item.task}`} sx={{ ml: { sm: 'auto' } }}>
                Confirm
              </Button>
            )}
          </Box>
          <Collapse in={showSource} unmountOnExit>
            <Box sx={{ borderLeft: 3, borderColor: 'primary.main', pl: 2, py: 0.5, mt: 1.5 }}>
              <Typography variant="body2">
                <strong>{personName(item.source.speaker)}:</strong> “{item.source.quote}”
              </Typography>
              <Typography variant="caption">Transcript {item.source.time} · internal only</Typography>
            </Box>
          </Collapse>
        </Box>
      </Box>
    </Box>
  );
}

type TabId = 'actions' | 'summary' | 'questions' | 'transcript';

function OverviewPage(props: Props) {
  const { items, questions, summary, summaryStatus, sharedWith, changedSinceShare } = props;
  const [tab, setTab] = useState<TabId>('actions');
  const mine = items.filter((i) => i.owner === ME);
  const others = items.filter((i) => i.owner !== ME);
  const toConfirm = items.filter((i) => i.status === 'ai').map((i) => i.id);
  // "Confirm all" sits with everyone else's items, so it never confirms yours.
  const othersToConfirm = others.filter((i) => i.status === 'ai').map((i) => i.id);
  const openQuestions =questions.filter((q) => q.status === 'ai').length;
  const stale = Boolean(stalePoint(summary, items));
  const summaryReady = summaryStatus !== 'ai' && !stale;

  const rows = (list: ActionItem[]) => (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {list.map((item) => (
        <ActionRow key={item.id} item={item} onEdit={() => props.onEdit(item.id)} onConfirm={() => props.onConfirmItem(item.id)} />
      ))}
    </Box>
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        {meeting.title}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 5 }}>
        <Typography>
          {meeting.date} · {meeting.time} · {meeting.minutes} min
        </Typography>
        <AvatarGroup max={people.length + 1} spacing={8}>
          {people.map((p) => (
            <PersonAvatar key={p.id} id={p.id} size={32} />
          ))}
        </AvatarGroup>
      </Box>

      {sharedWith && (
        <Alert
          severity={changedSinceShare ? 'warning' : 'info'}
          sx={{ mb: 4 }}
          action={
            <Button color="inherit" onClick={changedSinceShare ? props.onShare : props.onViewShared}>
              {changedSinceShare ? 'Review and reshare' : 'View their copy'}
            </Button>
          }
        >
          {changedSinceShare ? `You changed something after sharing. ${sharedWith} still sees the older copy.` : `Summary shared with ${sharedWith}.`}
        </Alert>
      )}

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 3 }}>
          <Tabs value={tab} onChange={(_, next) => setTab(next)} aria-label="What the meeting produced" variant="scrollable" scrollButtons={false} sx={{ borderBottom: 1, borderColor: 'divider', '& .MuiTab-root': { minWidth: 0, px: { xs: 0.75, sm: 2 } } }}>
            <Tab value="actions" label="Actions" />
            <Tab value="summary" label="Summary" />
            <Tab value="questions" label="Questions" />
            <Tab value="transcript" label="Transcript" />
          </Tabs>

          {tab === 'actions' && (
            <Box>
              <Typography variant="h6" component="h2">
                Given to you ({mine.length})
              </Typography>
              <Typography variant="body2">Check these first. The AI can name the wrong person.</Typography>
              {rows(mine)}
              <Divider sx={{ my: 3 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="h6" component="h2">
                  Everyone else ({others.length})
                </Typography>
                <Button startIcon={<DoneAllIcon />} disabled={othersToConfirm.length === 0} onClick={() => props.onConfirmItems(othersToConfirm)}>
                  Confirm all ({othersToConfirm.length})
                </Button>
              </Box>
              {rows(others)}
            </Box>
          )}

          {tab === 'summary' && (
            <SummaryCard points={summary} status={summaryStatus} items={items} onVerify={props.onVerifySummary} onSave={props.onSaveSummary} onUseSuggestion={props.onUseSuggestion} />
          )}

          {tab === 'questions' && (
            <Box component="section" aria-label="Open questions">
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                <Button startIcon={<DoneAllIcon />} disabled={openQuestions === 0} onClick={props.onConfirmQuestions} aria-label="Confirm all open questions">
                  Confirm all ({openQuestions})
                </Button>
              </Box>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {questions.map((q) => (
                  <Box component="li" key={q.id} sx={{ py: 2.5, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
                    <Typography variant="subtitle1" component="p" sx={{ mb: 1 }}>
                      {q.text}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                      <StatusChip status={q.status} />
                      {q.status === 'ai' && (
                        <Button variant="outlined" startIcon={<CheckIcon />} onClick={() => props.onVerifyQuestion(q.id)} aria-label={`Confirm question: ${q.text}`}>
                          Confirm
                        </Button>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {tab === 'transcript' && <TranscriptCard />}

          <Divider />
          <Button variant="contained" size="large" fullWidth onClick={props.onShare}>
            Share with someone outside
          </Button>
        </Grid>

        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box component="section" aria-labelledby="ready-title" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h6" component="h2" id="ready-title">
              Before you share
            </Typography>
            <Typography variant="body2" role="status">
              {summaryReady ? 'You have checked the summary.' : stale ? 'The summary no longer matches an item you changed.' : 'The summary is still an AI draft.'}
            </Typography>
            <Typography variant="body2">
              {toConfirm.length === 0 ? 'All action items are checked.' : `Action items not checked yet: ${toConfirm.length} of ${items.length}.`}
            </Typography>
            {!summaryReady && tab !== 'summary' && (
              <Button variant="outlined" onClick={() => setTab('summary')}>
                Check the summary
              </Button>
            )}
          </Box>

          <Box component="section" aria-labelledby="recording-title">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              <Typography variant="h6" component="h2" id="recording-title">
                Recording
              </Typography>
              <Chip color="primary" icon={<LockIcon />} label="Internal only" />
            </Box>
            <Box sx={{ position: 'relative', aspectRatio: '16 / 9', display: 'grid', placeItems: 'center', borderRadius: 1, bgcolor: 'primary.dark', color: 'primary.contrastText' }}>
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
        </Grid>
      </Grid>
    </Box>
  );
}

export default OverviewPage;
