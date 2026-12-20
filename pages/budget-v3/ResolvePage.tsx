// Frame 3: payments waiting for both of you, and disputes.
import { useState } from 'react';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { usd, isWaiting, leftText, nameOf, other, PEOPLE, totals, type Person, type State, type Tx } from './data';
import { Line, Permissions, StatusChips } from './parts';
import Block, { Part } from './Block';
import TwoColumns from './TwoColumns';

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

const meta = (state: State, t: Tx) => `${nameOf(state, t.category)} · ${t.date} · added by ${t.addedBy}`;

function Waiting({ state, viewer, t, onConfirm, onDispute, onTx }: Props & { t: Tx }) {
  const category = totals(state, t.category);
  const all = totals(state);
  const mine = t.confirmedBy.includes(viewer);
  return (
    <Block id={`wait-${t.id}`} title={t.title} meta={meta(state, t)} aside={usd(t.amount)}>
      <Box>
        <StatusChips t={t} viewer={viewer} />
      </Box>
      <Part label="Who has confirmed">
        {PEOPLE.map((p) => {
          const yes = t.confirmedBy.includes(p);
          const Icon = yes ? CheckCircleOutlinedIcon : HourglassEmptyIcon;
          return (
            <Box key={p} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5 }}>
              <Icon color={yes ? 'success' : 'disabled'} />
              <Typography variant="subtitle2" component="p" sx={{ flex: 1 }}>
                {p}
                {p === viewer ? ' (you)' : ''}
              </Typography>
              <Typography variant={yes ? 'subtitle2' : 'body2'} sx={{ color: yes ? 'success.main' : 'text.primary' }}>{yes ? (p === t.addedBy ? 'Confirmed by adding it' : 'Confirmed') : 'Not confirmed yet'}</Typography>
            </Box>
          );
        })}
      </Part>
      <Part label="Once you both confirm">
        <Line label={nameOf(state, t.category)} value={`${usd(category.spent)} → ${usd(category.spent + t.amount)} of ${usd(category.budget)}`} />
        <Line label="This category" value={leftText(category.left - t.amount)} />
        <Line label="Whole month" value={leftText(all.left - t.amount)} />
      </Part>
      {t.dispute ? (
        <Alert severity="warning">Confirmation is on hold until the dispute below is settled.</Alert>
      ) : (
        <>
          {mine && <Alert severity="info">You have confirmed. Waiting for {other(viewer)}.</Alert>}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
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
    </Block>
  );
}

function Disputed({ state, viewer, t, onTx, onClose, onRemove, onNote }: Props & { t: Tx }) {
  const [note, setNote] = useState('');
  const dispute = t.dispute!;
  const raised = dispute.by === viewer;
  return (
    <Block id={`dispute-${t.id}`} title={t.title} meta={meta(state, t)} aside={usd(t.amount)}>
      <Box>
        <StatusChips t={t} viewer={viewer} />
      </Box>
      <Part label="Reason">
        <Typography variant="subtitle1" component="p">
          {dispute.reason}
        </Typography>
        <Typography variant="body2">{isWaiting(t) ? 'It is not counted.' : 'It stays counted in the totals until this is settled.'}</Typography>
      </Part>

      <Part label="Notes">
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
        {dispute.notes.map((n, i) => (
          <Box key={i} sx={{ bgcolor: 'background.default', borderRadius: 1, px: 1.5, py: 1 }}>
            <Typography variant="subtitle2" component="p">
              {n.who === viewer ? 'You' : n.who}
            </Typography>
            <Typography variant="body2">{n.text}</Typography>
          </Box>
        ))}
        {!dispute.notes.length && <Typography variant="body2">No notes yet.</Typography>}
      </Box>
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim()) return;
          onNote(t, note.trim());
          setNote('');
        }}
        sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'flex-end' }, gap: 1 }}
      >
        <Box sx={{ flex: 1 }}>
          <TopField label="Add a note" value={note} onChange={(e) => setNote(e.target.value)} />
        </Box>
        <Button color="secondary" type="submit" variant="outlined" disabled={!note.trim()} sx={{ height: 40 }}>
          Send
        </Button>
      </Box>

      </Part>

      <Part label="What you can do">
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          {raised
            ? `You raised this. Close it if it is correct after all, or wait for ${other(viewer)} to agree to remove it.`
            : `${dispute.by} raised this. If you agree it is wrong, remove it (you can add the right one afterwards). Otherwise explain in a note; only ${dispute.by} can close the dispute.`}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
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
      </Part>
    </Block>
  );
}

export default function ResolvePage(props: Props) {
  const { state, viewer, onDone } = props;
  const waiting = state.txs.filter(isWaiting);
  const disputed = state.txs.filter((t) => t.dispute);
  const side = (
    <>
          <Permissions viewer={viewer} />
    </>
  );

  return (
    <TwoColumns side={side}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Approvals and disputes
          </Typography>
          <Typography>You are viewing as {viewer}. Payments above $150 need both of you.</Typography>
        </Box>

        <Box component="section" aria-labelledby="joint-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h5" component="h2" id="joint-title" sx={{ scrollMarginTop: 16 }}>
            Joint confirmation ({waiting.length})
          </Typography>
          {waiting.map((t) => (
            <Waiting key={t.id} {...props} t={t} />
          ))}
          {!waiting.length && <Alert severity="success">No payments are waiting for confirmation.</Alert>}
        </Box>

        <Box component="section" aria-labelledby="dispute-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h5" component="h2" id="dispute-title" sx={{ scrollMarginTop: 16 }}>
            Disputes ({disputed.length})
          </Typography>
          {disputed.map((t) => (
            <Disputed key={t.id + viewer} {...props} t={t} />
          ))}
          {!disputed.length && <Alert severity="success">No open disputes.</Alert>}
        </Box>

        {/* One action, at the end. */}
        <Box>
          <Button variant="outlined" size="large" fullWidth onClick={onDone}>
            See updated overview
          </Button>
        </Box>
    </TwoColumns>
  );
}
