import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRICE, RENEWAL, TODAY, assumptions, resumeDate } from './data';
import type { Choice } from './data';
import AppShell from './AppShell';
import type { Shell } from './AppShell';
import DownloadFiles from './DownloadFiles';
import StorageMeter from './StorageMeter';

const SUSPENDED = `Free plan limits apply. Uploading and syncing are suspended while you use more than ${FREE_LIMIT} GB.`;
const KEPT = 'Your files are not deleted immediately.';

function describe(choice: Choice) {
  if (choice.action === 'pause') {
    const resume = resumeDate(choice.months);
    return {
      headline: `Your pause starts on ${RENEWAL}`,
      summary: `No charge during the pause. ${PRICE} a month restarts on ${resume}.`,
      timeline: [
        { when: `Until ${RENEWAL}`, what: 'Professional works as usual. You can still call off the pause.' },
        { when: `${RENEWAL}: pause starts`, what: `${SUSPENDED} ${KEPT}` },
        { when: `${resume}: Professional returns`, what: `You are charged ${PRICE}, and uploading and syncing start again.` },
      ],
    };
  }
  if (choice.timing === 'now')
    return {
      headline: 'Your subscription is cancelled',
      summary: `Professional ended today, ${TODAY}. You will not be charged again.`,
      timeline: [
        { when: `Today, ${TODAY}`, what: SUSPENDED },
        { when: 'From now on', what: `${KEPT} You stay on the Free plan.` },
      ],
    };
  return {
    headline: `Your subscription ends on ${RENEWAL}`,
    summary: 'You keep Professional until then. You will not be charged again.',
    timeline: [
      { when: `Until ${RENEWAL}`, what: 'Professional works as usual. You can still change your mind.' },
      { when: `${RENEWAL}: Free plan starts`, what: SUSPENDED },
      { when: 'After that', what: `${KEPT} You stay on the Free plan.` },
    ],
  };
}

type Props = {
  shell: Shell;
  choice: Choice;
  downloadRequested: boolean;
  onDownload: () => void;
  onUndo: () => void;
};

// Frame 3: what happened, when it takes effect and what to do next.
function ConfirmationPage({ shell, choice, downloadRequested, onDownload, onUndo }: Props) {
  const { onHome, onPrototype } = shell;
  const pause = choice.action === 'pause';
  const now = !pause && choice.timing === 'now';
  const { headline, summary, timeline } = describe(choice);

  const aside = (
    <Box component="section" aria-label="Storage" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h6" component="h2">
        Your storage
      </Typography>
      <StorageMeter plan="free" compact />
    </Box>
  );

  return (
    <AppShell shell={shell} title="All set" subtitle="Here is what happens next." aside={aside} notes={assumptions(choice)}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <CheckIcon color="success" sx={{ fontSize: 40 }} />
          <Box role="status">
            <Typography variant="h5" component="h2" gutterBottom>
              {headline}
            </Typography>
            <Typography>{summary}</Typography>
          </Box>
        </Box>

        {/* Runs to both edges of the white paper, past its padding. */}
        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        <Box>
          <Typography variant="h6" component="h2" gutterBottom>
            Timeline
          </Typography>
          <TableContainer tabIndex={0} role="region" aria-label="What happens when, scrollable table">
            <Table aria-label="What happens when" sx={{ minWidth: 520 }}>
              <TableHead>
                <TableRow>
                  <TableCell>When</TableCell>
                  <TableCell>What happens</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {timeline.map((entry) => (
                  <TableRow key={entry.when}>
                    <TableCell component="th" scope="row" sx={{ width: '32%' }}>
                      {entry.when}
                    </TableCell>
                    <TableCell>{entry.what}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h6" component="h2">
            Next: look after your files{now ? '' : ` before ${RENEWAL}`}
          </Typography>
          <Typography>Download a copy first. To upload and sync under the {FREE_LIMIT} GB limit, remove at least {OVER} GB.</Typography>
          <DownloadFiles variant="contained" size="small" requested={downloadRequested} onRequest={onDownload}>
            <Button color="primary" variant="outlined" size="small" onClick={() => onPrototype('Reviewing large files')}>
              Review large files
            </Button>
          </DownloadFiles>
        </Box>

        <Divider />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2 }}>
          {now ? (
            <Button color="secondary" variant="outlined" size="large" onClick={() => onPrototype('Subscribing again')}>
              Subscribe again
            </Button>
          ) : (
            <Button color="secondary" variant="outlined" size="large" onClick={onUndo}>
              {pause ? 'Call off the pause' : 'Undo cancellation'}
            </Button>
          )}
          <Button variant="text" size="large" onClick={onHome}>
            Back to subscription
          </Button>
        </Box>
      </Box>
    </AppShell>
  );
}

export default ConfirmationPage;
