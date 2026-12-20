import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { FREE_LIMIT, OVER, PRICE, RENEWAL, TODAY, resumeDate } from './data';
import type { Choice } from './data';
import { DownloadFiles } from './parts';
import StorageMeter from './StorageMeter';
import TwoColumns from './TwoColumns';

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
  choice: Choice;
  downloadRequested: boolean;
  onDownload: () => void;
  onUndo: () => void;
  onHome: () => void;
  onPrototype: (what: string) => void;
};

// Frame 3: what happened, when it takes effect and what to do next.
function ConfirmationPage({ choice, downloadRequested, onDownload, onUndo, onHome, onPrototype }: Props) {
  const pause = choice.action === 'pause';
  const now = !pause && choice.timing === 'now';
  const { headline, summary, timeline } = describe(choice);

  const side = (
    <>
      <Typography variant="overline" component="h2">
        Your storage
      </Typography>
      <StorageMeter plan="free" compact />
    </>
  );

  return (
    <TwoColumns side={side}>
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <CheckIcon color="success" fontSize="large" />
        <Box role="status">
          <Typography variant="h4" component="h1" gutterBottom>
            {headline}
          </Typography>
          <Typography>{summary}</Typography>
        </Box>
      </Box>

      <Block title="What happens when">
        {timeline.map((entry) => (
          <Box key={entry.when}>
            <Typography variant="subtitle1" component="h4">
              {entry.when}
            </Typography>
            <Typography variant="body2">{entry.what}</Typography>
          </Box>
        ))}
      </Block>

      <Block title="Look after your files" meta={now ? 'Do this soon' : `Best done before ${RENEWAL}`}>
        <Typography variant="body2">
          Download a copy first. To upload and sync under the {FREE_LIMIT} GB limit, remove at least {OVER} GB.
        </Typography>
        <DownloadFiles requested={downloadRequested} onRequest={onDownload} />
        <Box>
          <Button onClick={() => onPrototype('Reviewing large files')}>Review large files</Button>
        </Box>
      </Block>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Button variant="contained" size="large" fullWidth onClick={onHome}>
          Back to my plan
        </Button>
        {now ? (
          <Button fullWidth onClick={() => onPrototype('Subscribing again')}>
            Subscribe again
          </Button>
        ) : (
          <Button fullWidth onClick={onUndo}>
            {pause ? 'Call off the pause' : 'Undo cancellation'}
          </Button>
        )}
      </Box>
    </TwoColumns>
  );
}

export default ConfirmationPage;
