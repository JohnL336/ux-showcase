// Frame 3: payments waiting for both of you, and disputes.
import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { usd, isWaiting, leftText, nameOf, other, PEOPLE, totals, type Person, type State, type Tx } from './data';
import { Line, Permissions, StatusChips } from './parts';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  state: State;
  viewer: Person;
  onTx: (id: string) => void;
  onConfirm: (t: Tx) => void;
  onDispute: (t: Tx) => void;
  onClose: (t: Tx) => void;
  onRemove: (t: Tx) => void;
  onNote: (t: Tx, text: string) => void;
  onDone: () => void;
};

function Header({ state, viewer, t }: { state: State; viewer: Person; t: Tx }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 1 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle1" component="h3">
          {t.title}
        </Typography>
        <Typography sx={{ mb: 1 }}>
          {nameOf(state, t.category)} · {t.date} · added by {t.addedBy}
        </Typography>
        <StatusChips t={t} viewer={viewer} />
      </Box>
      <Typography variant="h5" component="p">
        {usd(t.amount)}
      </Typography>
    </Box>
  );
}

function Waiting({ state, viewer, t, onConfirm, onDispute, onTx }: Props & { t: Tx }) {
  const category = totals(state, t.category);
  const all = totals(state);
  const mine = t.confirmedBy.includes(viewer);
  return (
    <Box>
      <Header state={state} viewer={viewer} t={t} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, my: 2 }}>
        {PEOPLE.map((p) => {
          const yes = t.confirmedBy.includes(p);
          return <Line key={p} label={`${p}${p === viewer ? ' (you)' : ''}`} value={yes ? (p === t.addedBy ? 'Confirmed by adding it' : 'Confirmed') : 'Not confirmed yet'} />;
        })}
      </Box>
      <Typography sx={{ mb: 2 }}>
        <b>Not counted yet.</b> Once you both confirm: {nameOf(state, t.category)} goes from {usd(category.spent)} to {usd(category.spent + t.amount)} of {usd(category.budget)} ({leftText(category.left - t.amount)}), and the month has {leftText(all.left - t.amount)}.
      </Typography>
      {t.dispute ? (
        <Alert severity="warning">Confirmation is on hold until the dispute below is settled.</Alert>
      ) : (
        <>
          {mine && <Alert severity="info" sx={{ mb: 2 }}>You have confirmed. Waiting for {other(viewer)}.</Alert>}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {!mine && (
              <Button variant="contained" onClick={() => onConfirm(t)}>
                Confirm {usd(t.amount)}
              </Button>
            )}
            <Button color="secondary" variant="outlined" onClick={() => onDispute(t)}>
              Dispute
            </Button>
            <Button onClick={() => onTx(t.id)}>View details</Button>
          </Box>
        </>
      )}
    </Box>
  );
}

function Disputed({ state, viewer, t, onTx, onClose, onRemove, onNote }: Props & { t: Tx }) {
  const [note, setNote] = useState('');
  const dispute = t.dispute!;
  const raised = dispute.by === viewer;
  return (
    <Box>
      <Header state={state} viewer={viewer} t={t} />
      <Typography sx={{ my: 2 }}>
        Reason: <b>{dispute.reason}</b>. {isWaiting(t) ? 'It is not counted.' : 'It stays counted in the totals until this is settled.'}
      </Typography>

      <Typography variant="subtitle2" component="h4" gutterBottom>
        Notes
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
        {dispute.notes.map((n, i) => (
          <Typography key={i}>
            <b>{n.who === viewer ? 'You' : n.who}:</b> {n.text}
          </Typography>
        ))}
        {!dispute.notes.length && <Typography>No notes yet.</Typography>}
      </Box>
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim()) return;
          onNote(t, note.trim());
          setNote('');
        }}
        sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, mb: 2 }}
      >
        <Box sx={{ flex: 1 }}>
          <TopField label="Add a note" value={note} onChange={(e) => setNote(e.target.value)} />
        </Box>
        <Button color="secondary" type="submit" variant="outlined" disabled={!note.trim()} sx={{ height: 40 }}>
          Send
        </Button>
      </Box>

      <Typography sx={{ mb: 2 }}>
        {raised
          ? `You raised this. Close it if it is correct after all, or wait for ${other(viewer)} to agree to remove it.`
          : `${dispute.by} raised this. If you agree it is wrong, remove it (you can add the right one afterwards). Otherwise explain in a note; only ${dispute.by} can close the dispute.`}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        {raised ? (
          <Button variant="contained" onClick={() => onClose(t)}>
            It is correct, close dispute
          </Button>
        ) : (
          <Button variant="contained" onClick={() => onRemove(t)}>
            Agree and remove
          </Button>
        )}
        <Button onClick={() => onTx(t.id)}>{dispute.reason === 'Wrong category' ? 'Fix the category' : 'View details'}</Button>
      </Box>
    </Box>
  );
}

export default function ResolvePage(props: Props) {
  const { state, viewer, onDone } = props;
  const waiting = state.txs.filter(isWaiting);
  const disputed = state.txs.filter((t) => t.dispute);
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Approvals and disputes
          </Typography>
          <Typography>You are viewing as {viewer}. Payments above $150 need both of you.</Typography>
        </Box>

        <Box component="section" aria-labelledby="joint-title" sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Typography variant="h6" component="h2" id="joint-title">
            Joint confirmation ({waiting.length})
          </Typography>
          {waiting.map((t, i) => (
            <Box key={t.id} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {i > 0 && <Divider />}
              <Waiting {...props} t={t} />
            </Box>
          ))}
          {!waiting.length && <Alert severity="success">No payments are waiting for confirmation.</Alert>}
        </Box>

        <Divider />

        <Box component="section" aria-labelledby="dispute-title" sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Typography variant="h6" component="h2" id="dispute-title">
            Disputes ({disputed.length})
          </Typography>
          {disputed.map((t, i) => (
            <Box key={t.id + viewer} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {i > 0 && <Divider />}
              <Disputed {...props} t={t} />
            </Box>
          ))}
          {!disputed.length && <Alert severity="success">No open disputes.</Alert>}
        </Box>

        <Divider />

        {/* One action, at the end. */}
        <Box>
          <Button color="secondary" variant="outlined" size="large" onClick={onDone}>
            See updated overview
          </Button>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Permissions viewer={viewer} />
        </Box>
      </Grid>
    </Grid>
  );
}
