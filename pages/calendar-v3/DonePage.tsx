import { Fragment } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { INVITES, clashes, clock, heldSlot, outcome, range } from './data';
import type { Choices, Kind } from './data';
import { Gantt } from './Gantt';
import { Letter } from './parts';
import { calendarRow } from './rows';
import type { GanttRow } from './rows';
import SideRail from './SideRail';
import TwoColumns from './TwoColumns';

// The role colour of each status chip.
const STATUS_ROLE: Record<Kind, 'success' | 'warning' | 'info' | 'error'> = {
  accept: 'success',
  tentative: 'warning',
  propose: 'info',
  delegate: 'info',
  decline: 'error',
};

const STATUS: Record<Kind, string> = {
  accept: 'Accepted',
  tentative: 'Tentative',
  propose: 'Waiting for organiser',
  delegate: 'Waiting for agreement',
  decline: 'Declined',
};

// A divider that reaches both edges of the white card, past its padding.
const fullWidth = { mx: { xs: -2.5, md: -4 } };

// After sending: where each reply stands now.
type Props = { sent: Choices; onChange: () => void; onRestart: () => void };

// The updated day, once the replies are sent.
function sentRows(sent: Choices) {
  const rows: GanttRow[] = [calendarRow];
  let last = 13 * 60;

  for (const i of INVITES) {
    const c = sent[i.id]!;
    // A delegation keeps its original slot visible until it is agreed.
    const slot = c.kind === 'delegate' ? i : heldSlot(i, c);
    if (!slot) continue;
    const doubled = c.kind !== 'delegate' ? clashes(i.id, slot, sent) : [];
    last = Math.max(last, slot.end);
    rows.push({
      key: i.id,
      letter: i.letter,
      title: i.title,
      bars: [{ key: i.id, start: slot.start, end: slot.end, text: range(slot.start, slot.end), short: clock(slot.start), look: c.kind === 'accept' ? 'solid' : c.kind === 'tentative' ? 'tentative' : 'waiting' }],
      marks: doubled,
    });
  }
  return { rows, last };
}

function DonePage({ sent, onChange, onRestart }: Props) {
  const { rows, last } = sentRows(sent);

  // The line under the chart explains only what the chart is showing right now.
  const looks = new Set(rows.flatMap((r) => r.bars.map((b) => b.look)));
  const helper =
    [
      looks.has('solid') && 'Filled bars are accepted.',
      looks.has('tentative') && 'Striped bars are tentative.',
      looks.has('waiting') && 'Dashed bars are waiting for an answer.',
      rows.some((r) => r.marks?.length) && 'Red lines show double-booked minutes.',
    ]
      .filter(Boolean)
      .join(' ') || 'No invitations were added to your day.';

  return (
    <TwoColumns side={<SideRail />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <CheckIcon color="success" fontSize="large" />
          <Typography variant="h4" component="h1">
            Replies sent
          </Typography>
        </Box>

        <Box>
          <Gantt rows={rows} last={last} />
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            {helper}
          </Typography>
        </Box>

        <Divider sx={fullWidth} />

        <Box component="section" aria-labelledby="replies-title">
          <Typography variant="h6" component="h2" id="replies-title" gutterBottom>
            Your replies
          </Typography>
          {INVITES.map((i, n) => {
            const c = sent[i.id]!;
            const held = heldSlot(i, c);
            const doubled = held ? clashes(i.id, held, sent) : [];
            return (
              <Fragment key={i.id}>
                {n > 0 && <Divider />}
                <Box sx={{ display: 'flex', gap: 2, py: 3 }}>
                  <Letter letter={i.letter} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" component="h3">
                        {i.title}
                      </Typography>
                      <Chip size="small" color={STATUS_ROLE[c.kind]} label={STATUS[c.kind]} />
                    </Box>
                    <Typography sx={{ mt: 1 }}>{outcome(i, c)}</Typography>
                    {c.note && <Typography variant="body2">Your note: “{c.note}”</Typography>}
                    {doubled.length > 0 && (
                      <Alert severity="error" role="note" sx={{ mt: 1 }}>
                        Double-booked with {doubled.map((o) => o.title).join(' and ')}
                      </Alert>
                    )}
                  </Box>
                </Box>
              </Fragment>
            );
          })}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button variant="contained" size="large" fullWidth onClick={onChange}>
            Change responses
          </Button>
          <Button fullWidth onClick={onRestart}>
            Start over
          </Button>
        </Box>
    </TwoColumns>
  );
}

export default DonePage;
