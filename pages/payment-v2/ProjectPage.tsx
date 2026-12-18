import { useState } from 'react';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { mainPaper } from '../_v2/withV2Rules';
import { Line } from './parts';
import { sidePanel } from './sidePanel';
import { DEADLINE, DEADLINE_SHORT, OWNER_BACK, PEOPLE, TIME_LEFT, type Moment } from './data';

const FILE = 'Harbor-Festival-posters';

const CONTACTS = [
  { person: PEOPLE.finance, note: 'Can update the card and pay' },
  { person: PEOPLE.admin, note: 'Can update the card and pay' },
  { person: PEOPLE.owner, note: `On vacation until ${OWNER_BACK}. Not needed to pay` },
];

// A sample poster. Its colour is a theme colour, not a loose hex value.
function Poster({ bg, fg, title, sub }: { bg: string; fg: string; title: string; sub: string }) {
  return (
    <Box sx={{ width: 150, height: 212, bgcolor: bg, color: fg, borderRadius: 1, p: 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <Typography variant="h6" component="p">
        {title}
      </Typography>
      <Typography variant="body2">{sub}</Typography>
    </Box>
  );
}

// Frame 3: what an employee sees. A warning in the grace period, a read-only state after the deadline.
function ProjectPage({ moment, paid, notified, onNotify }: { moment: Moment; paid: boolean; notified: boolean; onNotify: () => void }) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState('pdf');
  const [exported, setExported] = useState('');
  const [zoom, setZoom] = useState(100);

  const suspended = !paid && moment === 'after';
  const warning = !paid && moment === 'grace';

  const contacts = (
    <Box sx={{ mt: 1 }}>
      {CONTACTS.map((c) => (
        <Typography variant="body2" key={c.person.name} sx={{ color: 'text.secondary' }}>
          {c.person.name} ({c.person.title.toLowerCase()}): {c.note}.
        </Typography>
      ))}
    </Box>
  );

  // A ghost button in the page alerts (its text lines up with the description), outlined in the pop-up.
  const notify = (ghost: boolean) =>
    notified ? (
      <Typography variant="body2" role="status">
        Message sent to {PEOPLE.finance.first} and {PEOPLE.admin.first}.
      </Typography>
    ) : (
      <Button variant={ghost ? 'text' : 'outlined'} color="secondary" onClick={onNotify} sx={{ fontWeight: 700, ...(ghost ? { ml: { xs: 0, sm: -1 }, px: { xs: 0, sm: 1 } } : {}) }}>
        Tell {PEOPLE.finance.first} and {PEOPLE.admin.first} it’s urgent
      </Button>
    );

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Harbor Festival posters
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip size="small" color="error" label="Urgent: due to client today" />
          {suspended && <Chip size="small" color="secondary" icon={<VisibilityOutlinedIcon />} label="Read-only" />}
        </Box>
      </Box>

      {warning && (
        <Alert severity="warning">
          <AlertTitle>Your company’s payment failed. You can keep working for now.</AlertTitle>
          <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
            If it isn’t resolved by {DEADLINE} ({TIME_LEFT} left), editing and exporting stop. Export anything urgent before then. You don’t need to pay anything yourself.
          </Typography>
          {notify(true)}
        </Alert>
      )}
      {suspended && (
        <Alert severity="error" icon={<LockOutlinedIcon />}>
          <AlertTitle>Editing and exporting are suspended</AlertTitle>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Your company’s payment was not resolved by {DEADLINE}. Your projects are safe and you can still open and view them. Access returns as soon as someone pays.</Typography>
          <Box sx={{ mt: 1 }}>{notify(true)}</Box>
        </Alert>
      )}
      {paid && (
        <Alert severity="success">
          The payment problem is resolved. Editing and exporting work as usual.
        </Alert>
      )}

      <Box>
        {/* The export action sits with the tools, always in the same place. */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
          <IconButton aria-label="Select tool" disabled={suspended} color="secondary">
            <NearMeOutlinedIcon />
          </IconButton>
          <IconButton aria-label="Shape tool" disabled={suspended}>
            <CropSquareIcon />
          </IconButton>
          <IconButton aria-label="Text tool" disabled={suspended}>
            <TextFieldsIcon />
          </IconButton>
          <IconButton aria-label="Comment tool" disabled={suspended}>
            <ChatBubbleOutlineIcon />
          </IconButton>
          {suspended && <Typography variant="body1">Editing tools are off</Typography>}
          <Box sx={{ flex: 1 }} />
          <IconButton aria-label="Zoom out" disabled={zoom <= 60} onClick={() => setZoom(zoom - 20)}>
            <ZoomOutIcon />
          </IconButton>
          <Typography variant="body2">{zoom}%</Typography>
          <IconButton aria-label="Zoom in" disabled={zoom >= 140} onClick={() => setZoom(zoom + 20)}>
            <ZoomInIcon />
          </IconButton>
        </Box>
        <Box sx={{ bgcolor: 'background.default', borderRadius: 1, p: 3, minHeight: 320, overflow: 'auto' }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', zoom: zoom / 100 }}>
            <Poster bg="primary.main" fg="primary.contrastText" title="Harbor Festival" sub="12–14 June · Old Docks" />
            <Poster bg="secondary.main" fg="secondary.contrastText" title="Night Market" sub="Saturday from 18:00" />
            <Poster bg="primary.light" fg="primary.contrastText" title="Boats & Music" sub="Free entry" />
          </Box>
        </Box>
      </Box>

      {exported && (
        <Alert severity="success" onClose={() => setExported('')}>
          {exported} is ready.
        </Alert>
      )}

      <Box>
        <Button
          variant={suspended ? 'outlined' : 'contained'}
          color={suspended ? 'secondary' : 'primary'}
          size="large"
          startIcon={suspended ? <LockOutlinedIcon /> : <FileDownloadOutlinedIcon />}
          onClick={() => {
            setExported('');
            setOpen(true);
          }}
        >
          {suspended ? 'Export unavailable' : 'Export'}
        </Button>
      </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="access-title" sx={{ ...sidePanel, display: 'flex', flexDirection: 'column', gap: 1, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="access-title" sx={{ fontWeight: 700 }}>
            Your access
          </Typography>
          <Line label="Editing" value={suspended ? 'Off' : 'On'} />
          <Line label="Export" value={suspended ? 'Off' : 'On'} />
          <Line label="Viewing" value="On" />
          {!paid && <Line label={suspended ? 'Suspended since' : 'Changes on'} value={DEADLINE_SHORT} muted={suspended} />}
        </Box>
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{suspended ? 'Export is suspended' : 'Export project'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {suspended ? (
            <>
              <Typography variant="body1">This project can’t be exported until the company’s payment goes through. It is still here, read-only. Contact:</Typography>
              {contacts}
              <Box>{notify(false)}</Box>
            </>
          ) : (
            <>
              <Box sx={{ pt: 1 }}>
                <TopField select label="Format" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <MenuItem value="pdf">PDF for print</MenuItem>
                  <MenuItem value="png">PNG images</MenuItem>
                </TopField>
              </Box>
              {warning && (
                <Alert id="export-warning" severity="warning">
                  <AlertTitle sx={{ fontWeight: 700 }}>Payment unpaid: exporting stops soon</AlertTitle>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    This project is due to the client today. You can export it now. After the deadline you can’t edit or export it again until someone pays.
                  </Typography>
                </Alert>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions disableSpacing sx={{ px: 3, pb: 3, gap: 1, justifyContent: 'flex-start' }}>
          {!suspended && (
            <Button
              variant="contained"
              size="large"
              aria-describedby={warning ? 'export-warning' : undefined}
              onClick={() => {
                setExported(format === 'pdf' ? `${FILE}.pdf` : `${FILE}-images.zip`);
                setOpen(false);
              }}
            >
              Export now
            </Button>
          )}
          <Button size="large" onClick={() => setOpen(false)} sx={{ ml: suspended ? -2 : 0 }}>
            {suspended ? 'Close' : 'Cancel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}

export default ProjectPage;
