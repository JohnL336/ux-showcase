import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockIcon from '@mui/icons-material/Lock';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import ConsultantPreview from './ConsultantPreview';
import { meeting } from './meetingData';
import type { ActionItem, Question, Status, SummaryPoint } from './meetingData';
import { stalePoint } from './meetingLogic';
import { buildSharedCopy } from './shareModel';
import type { SharedCopy, ShareSettings } from './shareModel';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from './sidePaper';

type Props = {
  settings: ShareSettings;
  onSettings: (next: ShareSettings) => void;
  summary: SummaryPoint[];
  summaryStatus: Status;
  items: ActionItem[];
  questions: Question[];
  confirming: boolean;
  onReview: () => void;
  onCancelReview: () => void;
  onSend: (copy: SharedCopy) => void;
  onVerifySummary: () => void;
  onBack: () => void;
};

const neverShared = [`Recording (${meeting.minutes} min)`, 'Full transcript', 'Source quotes and timestamps', 'Edit history and original AI wording'];

// A switch that is shown, so people can see it exists, but can never be turned on.
function Locked({ label }: { label: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <FormControlLabel disabled sx={{ minWidth: 160, mr: 0 }} control={<Switch checked={false} />} label={label} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <LockIcon fontSize="small" color="disabled" />
        <Typography variant="caption">Internal only</Typography>
      </Box>
    </Box>
  );
}

function BulletList({ title, entries }: { title: string; entries: string[] }) {
  return (
    <Box>
      <Typography variant="subtitle1" component="h3">
        {title}
      </Typography>
      <Box component="ul" sx={{ pl: 3, my: 0.5 }}>
        {entries.map((text) => (
          <Typography component="li" variant="body2" key={text}>
            {text}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

function SharePage(props: Props) {
  const { settings, onSettings, summary, summaryStatus, items, questions } = props;
  const [acknowledged, setAcknowledged] = useState(false);
  const copy = buildSharedCopy(settings, summary, items, questions);
  const set = (change: Partial<ShareSettings>) => onSettings({ ...settings, ...change });

  const stale = Boolean(stalePoint(summary, items));
  const summaryReady = summaryStatus !== 'ai' && !stale;
  const emailOk = /^\S+@\S+\.\S+$/.test(settings.email);
  const ready = summaryReady && emailOk;

  const included = [
    'Meeting title and date',
    'Summary',
    ...(copy.actions ? [`Action items: ${copy.actions.length} of ${items.length}, with owner names`] : []),
    ...(copy.questions ? [`Open questions: ${copy.questions.length} of ${questions.length}`] : []),
  ];
  const excluded = [...neverShared, ...(copy.actions ? [] : ['Action items']), ...(copy.questions ? [] : ['Open questions'])];

  function closeDialog() {
    setAcknowledged(false);
    props.onCancelReview();
  }

  return (
    <Box>
      <Box sx={{ mb: 5 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={props.onBack} sx={{ ml: -1, mb: 1 }}>
          Back to meeting
        </Button>
        <Typography variant="h4" component="h1" gutterBottom>
          Share outside the company
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>Company policy: external sharing is allowed, but recordings and transcripts stay internal.</Typography>
      </Box>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={4} columnSpacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 6 }} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Typography variant="h6" component="h2">
            Who gets it
          </Typography>
          <TopField label="Name" value={settings.name} onChange={(e) => set({ name: e.target.value })} />
          <TopField
            type="email"
            label="Email"
            value={settings.email}
            onChange={(e) => set({ email: e.target.value })}
            error={!emailOk}
            helperText={emailOk ? 'Not part of this meeting' : 'Enter an email address.'}
          />
          <TopField select label="Access ends after" value={settings.expiryDays} onChange={(e) => set({ expiryDays: Number(e.target.value) })}>
            {[7, 14, 30].map((days) => (
              <MenuItem key={days} value={days}>
                {days} days
              </MenuItem>
            ))}
          </TopField>
        </Grid>

        <Grid size={{ xs: 4, sm: 8, md: 6 }} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Typography variant="h6" component="h2">
            What to include
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <FormControlLabel disabled control={<Switch checked />} label="Summary (always included)" />
            <FormControlLabel control={<Switch checked={settings.includeActions} onChange={(e) => set({ includeActions: e.target.checked })} />} label="Action items" />
            <FormControlLabel control={<Switch checked={settings.includeQuestions} onChange={(e) => set({ includeQuestions: e.target.checked })} />} label="Open questions" />
            <Locked label="Recording" />
            <Locked label="Transcript" />
          </Box>

          {(settings.includeActions || settings.includeQuestions) && (
            <Box>
              <Typography variant="subtitle1" component="p" id="unchecked-label">
                Items nobody has checked yet
              </Typography>
              <RadioGroup aria-labelledby="unchecked-label" value={settings.includeUnchecked ? 'all' : 'checked'} onChange={(e) => set({ includeUnchecked: e.target.value === 'all' })}>
                <FormControlLabel value="checked" control={<Radio />} label="Leave them out" />
                <FormControlLabel value="all" control={<Radio />} label="Include, labelled “AI draft”" />
              </RadioGroup>
            </Box>
          )}
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {!summaryReady && (
          <Alert
            severity="warning"
            action={
              <Button color="inherit" onClick={stale ? props.onBack : props.onVerifySummary}>
                {stale ? 'Fix summary' : 'I checked it'}
              </Button>
            }
          >
            {stale ? 'The summary still names the old owner of a task. Fix it before sharing.' : 'The summary is still an AI draft. Read it below, then confirm.'}
          </Alert>
        )}

        <Box>
          <Typography variant="h6" component="h2" id="preview-title" gutterBottom>
            Exactly what {settings.name.trim() || 'they'} will see
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Updates as you change the options. Nothing else is linked or attached.</Typography>
        </Box>
        <ConsultantPreview copy={copy} />

        <Box sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1, position: 'sticky', bottom: 0, py: 2, bgcolor: 'background.paper', zIndex: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Button variant="contained" size="large" disabled={!ready} onClick={props.onReview}>
            Review and share
          </Button>
          <Button size="large" onClick={props.onBack}>Cancel</Button>
        </Box>
      </Box>

      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-label="What is sent" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <BulletList title="They will get" entries={included} />
          <BulletList title="They will not get" entries={excluded} />
        </Box>
      </Grid>
      </Grid>

      <Dialog open={props.confirming && ready} onClose={closeDialog} maxWidth="sm" fullWidth aria-labelledby="confirm-title">
        <DialogTitle id="confirm-title">Share outside the company?</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 3 }}>
            <strong>{settings.name.trim() || settings.email}</strong> ({settings.email}) gets view-only access for {settings.expiryDays} days.
          </Typography>
          <Grid container columns={12} spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <BulletList title="They will get" entries={included} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <BulletList title="They will not get" entries={excluded} />
            </Grid>
          </Grid>
          <FormControlLabel
            sx={{ mt: 2 }}
            control={<Checkbox checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} />}
            label="I checked the preview. It is fine to send outside."
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDialog}>Go back</Button>
          <Button variant="contained" disabled={!acknowledged} onClick={() => props.onSend(copy)}>
            Share now
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default SharePage;
