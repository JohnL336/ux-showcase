import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { COPY, ORIGINAL, OWN_APPROVER, blockedBecause, byId, usd, isAuto, isDuplicate, isMeal, isOwn, listed, needsExplanation, statusOf } from './data';
import type { Expense, Id, Review } from './data';
import StatusChip from './StatusChip';
import TypeIcon from './TypeIcon';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  id: Id;
  review: Review;
  onChange: (review: Review) => void;
  onOpen: (id: Id) => void;
  onApprove: (id: Id) => void;
  onSummary: () => void;
};

// One fact: the label, then the value in a second column. All values start on the same left line.
// When the expense has the whole panel to itself ("wide"), the second column starts in the middle.
function Row({ label, value, wide }: { label: string; value: string; wide: boolean }) {
  const columns = '112px minmax(0, 1fr)';
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: wide ? { xs: columns, sm: '1fr 1fr' } : columns,
        columnGap: wide ? { xs: 2, sm: 0 } : 2,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0 },
      }}
    >
      <Typography sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography>{value}</Typography>
    </Box>
  );
}

// The company rules that apply to this expense, and whether each one is satisfied.
function checks(e: Expense, review: Review) {
  const list: { ok: boolean; text: string }[] = [];
  if (e.type === 'Hotel')
    list.push(
      e.amount > 350
        ? { ok: review.approved.includes(e.id), text: 'Hotel above $350: needs manager approval.' }
        : { ok: true, text: 'Hotel within $350: no extra approval rule.' },
    );
  if (isOwn(e)) list.push({ ok: false, text: 'You submitted it, so you cannot be the approver.' });
  if (e.type === 'Train' || e.type === 'Taxi')
    list.push({ ok: true, text: isAuto(e) ? 'Transport below $100: approved automatically.' : 'Transport of $100 or more: needs your review.' });
  if (isMeal(e) && e.amount > 100)
    list.push({ ok: true, text: 'Meal above $100: receipt attached.' }, { ok: !!e.note, text: `Meal above $100: explanation ${e.note ? 'attached' : 'missing'}.` });
  if (isMeal(e) && e.amount <= 100) list.push({ ok: true, text: 'Meal within $100: no explanation required.' });
  if (isDuplicate(e, review)) list.push({ ok: false, text: 'Duplicate: same receipt as another submission.' });
  else if (e.id === ORIGINAL) list.push({ ok: true, text: 'Duplicate merged: counted once.' });
  return list;
}

function steps(e: Expense, review: Review) {
  const sent = { label: 'Submitted', help: `${e.employee} · ${e.submitted}`, done: true };
  if (isAuto(e)) return [sent, { label: 'Approved automatically', help: 'Company rule', done: true }];
  if (isOwn(e)) return [sent, { label: 'Manager approval', help: `${OWN_APPROVER} · waiting`, done: false }];
  const status = statusOf(e, review);
  const decided = status === 'approved' || status === 'rejected';
  const list = [sent];
  if (e.id === ORIGINAL)
    list.push({ label: 'Duplicate check', help: review.merged ? `Merged with ${COPY} by Jordan` : 'Flagged · waiting for Jordan', done: review.merged });
  if (needsExplanation(e))
    list.push({ label: 'Explanation', help: review.asked.includes(e.id) ? `Asked ${e.employee} · waiting` : 'Missing', done: false });
  list.push({
    label: status === 'rejected' ? 'Rejected' : 'Jordan’s approval',
    help: status === 'approved' ? 'Approved' : status === 'rejected' ? 'Will not be paid' : 'Not decided',
    done: decided,
  });
  return list;
}

// A line that runs to both edges of the white panel (it cancels the panel's side padding).
const edgeToEdge = { mx: { xs: -2.5, md: -4 } };

// Frame 2: one expense in detail. An unmerged duplicate is shown side by side, in the same section as its merge button.
function ReviewPage({ id, review, onChange, onOpen, onApprove, onSummary }: Props) {
  const duplicate = isDuplicate(byId(id), review);
  // Before the merge, both addresses show the pair and the decisions are about the first one.
  const e = byId(duplicate ? ORIGINAL : id);
  const merged = review.merged && e.id === ORIGINAL;
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');

  const status = statusOf(e, review);
  const blocked = blockedBecause(e, review);
  const decided = status === 'approved' || status === 'rejected';
  const asked = review.asked.includes(e.id);

  // The picker lists the duplicate pair once.
  const choices = listed(review).filter((x) => x.id !== COPY);
  const at = choices.findIndex((x) => x.id === e.id);

  const undoRejection = () => {
    const rejected = { ...review.rejected };
    delete rejected[e.id];
    onChange({ ...review, rejected });
  };

  const submission = (copy: Expense) => (
    <Grid key={copy.id} size={{ xs: 12, sm: duplicate ? 6 : 12 }} component="section" aria-label={`Submission ${copy.id}`}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
        <Typography variant="h6" component="h2">
          {copy.id}
        </Typography>
        <StatusChip status={statusOf(copy, review)} />
      </Box>
      <Row wide={!duplicate} label="Vendor" value={copy.vendor} />
      <Row wide={!duplicate} label="Receipt no." value={copy.receiptNo} />
      <Row wide={!duplicate} label="Date" value={copy.date} />
      <Row wide={!duplicate} label="Total" value={usd(copy.amount)} />
      <Row wide={!duplicate} label="Submitted" value={copy.submitted} />
      {merged && <Row wide={!duplicate} label="Also submitted" value={`${byId(COPY).submitted} (merged)`} />}
      <Row wide={!duplicate} label="Explanation" value={copy.note || 'None written'} />
    </Grid>
  );

  const rejectButton = (
    <Button variant="outlined" color="secondary" size="large" onClick={() => setRejecting(true)}>
      Reject
    </Button>
  );

  // All actions for the expense sit together at the end of the main column:
  // an optional note, then one line of buttons that ends with "See summary".
  let note = '';
  let buttons = null;
  if (duplicate) {
    note = `Merging keeps one expense (${ORIGINAL}) with both submission times. Nothing is approved yet.`;
    buttons = (
      <Button variant="contained" size="large" onClick={() => onChange({ ...review, merged: true })}>
        Merge into one
      </Button>
    );
  } else if (status === 'rejected') {
    note = `Rejected: ${review.rejected[e.id]}`;
    buttons = (
      <Button color="secondary" variant="outlined" size="large" onClick={undoRejection}>
        Undo rejection
      </Button>
    );
  } else if (needsExplanation(e)) {
    note = asked ? `Waiting for ${e.employee}’s explanation.` : 'It cannot be approved without an explanation.';
    buttons = (
      <>
        <Button
          variant="contained"
          size="large"
          onClick={() => onChange({ ...review, asked: asked ? review.asked.filter((x) => x !== e.id) : [...review.asked, e.id] })}
        >
          {asked ? 'Cancel request' : 'Ask for explanation'}
        </Button>
        {rejectButton}
      </>
    );
  } else if (!blocked) {
    buttons = (
      <>
        <Button variant="contained" size="large" onClick={() => onApprove(e.id)}>
          Approve {usd(e.amount)}
        </Button>
        {rejectButton}
        {merged && (
          <Button color="primary" size="large" onClick={() => onChange({ ...review, merged: false })}>
            Undo merge
          </Button>
        )}
      </>
    );
  } else note = blocked;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 1 }}>
        <Box sx={{ width: { xs: '100%', sm: 320 }, mr: { sm: 3 }, mb: { xs: 3, sm: 0 } }}>
          <TopField select size="small" label="Expense" value={e.id} onChange={(event) => onOpen(event.target.value as Id)}>
            {choices.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {x.employee} · {x.type} · {usd(x.amount)}
                {isDuplicate(x, review) && ' (2 copies)'}
              </MenuItem>
            ))}
          </TopField>
        </Box>
        <Button color="primary" startIcon={<ArrowBackIcon />} disabled={at === 0} onClick={() => onOpen(choices[at - 1].id)}>
          Prev
        </Button>
        <Button color="primary" endIcon={<ArrowForwardIcon />} disabled={at === choices.length - 1} onClick={() => onOpen(choices[at + 1].id)}>
          Next
        </Button>
      </Box>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TypeIcon type={e.type} />
              <Typography variant="h5" component="h2">
                {e.employee} · {e.type}
              </Typography>
            </Box>
            <Typography variant="h5" component="p">
              {usd(e.amount)}
            </Typography>
          </Box>
          <Divider sx={edgeToEdge} />

          {duplicate && (
            <Alert severity="warning">
              Possible duplicate: both have the same vendor, date, amount and receipt number ({e.receiptNo}). Only the time submitted differs. The dinner can be paid once.
            </Alert>
          )}
          {needsExplanation(e) && !decided && (
            <Alert severity={asked ? 'info' : 'warning'}>
              {asked ? `You asked ${e.employee} for an explanation.` : 'This meal is above $100 and has no explanation.'}
            </Alert>
          )}
          {isOwn(e) && (
            <Alert severity="info">
              This is your own expense, so you cannot approve it. It has gone to {OWN_APPROVER}, your manager.
            </Alert>
          )}

          {/* The submissions, the merge and the decision are one section. */}
          <Grid container columns={12} spacing={{ xs: 3, sm: 6 }}>
            {duplicate ? [submission(byId(ORIGINAL)), submission(byId(COPY))] : submission(e)}
          </Grid>

          <Divider sx={edgeToEdge} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {note && buttons && (
              <Typography variant="body2" color="textSecondary">
                {note}
              </Typography>
            )}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
              {/* With nothing to decide, the note takes the buttons' place on the line. */}
              {buttons ?? (
                <Typography variant="body2" color="textSecondary">
                  {note}
                </Typography>
              )}
              <Button color="primary" size="large" onClick={onSummary}>
                See summary
              </Button>
            </Box>
          </Box>
        </Grid>

        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box component="section" aria-labelledby="steps-title">
            <Typography variant="h6" component="h2" id="steps-title" gutterBottom>
              Approval steps
            </Typography>
            <Stepper orientation="vertical" activeStep={-1}>
              {steps(e, review).map((step) => (
                <Step key={step.label} completed={step.done}>
                  <StepLabel optional={<Typography variant="caption">{step.help}</Typography>}>{step.label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
          <Divider />
          <Box component="section" aria-labelledby="checks-title">
            <Typography variant="h6" component="h2" id="checks-title" gutterBottom>
              Rule checks
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {checks(e, review).map((check) => (
                // The bullet is drawn at the very left edge, in line with the heading above.
                <Typography key={check.text} component="li" variant="body2" color="textSecondary" sx={{ position: 'relative', pl: 2, '&::before': { content: '"•"', position: 'absolute', left: 0 } }}>
                  {check.text}
                </Typography>
              ))}
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Dialog open={rejecting} onClose={() => setRejecting(false)} fullWidth maxWidth="xs">
        <DialogTitle>Reject {e.id}?</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TopField autoFocus multiline minRows={2} label={`Reason for ${e.employee}`} value={reason} onChange={(event) => setReason(event.target.value)} helperText={`Required, so ${e.employee} knows what to fix.`} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="primary" onClick={() => setRejecting(false)}>Cancel</Button>
          <Button
            variant="contained"
           
            disabled={!reason.trim()}
            onClick={() => {
              onChange({ ...review, rejected: { ...review.rejected, [e.id]: reason.trim() } });
              setRejecting(false);
              setReason('');
            }}
          >
            Reject expense
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ReviewPage;
