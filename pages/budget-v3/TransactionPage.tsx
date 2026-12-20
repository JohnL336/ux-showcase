// Frame 2: one transaction, and moving it to the right category.
import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import { usd, isWaiting, leftText, LIMIT, nameOf, totals, type CategoryId, type Person, type State, type Tx } from './data';
import { Left, Line, Permissions, StatusChips } from './parts';
import Block, { Part } from './Block';
import TwoColumns from './TwoColumns';

type Props = {
  state: State;
  viewer: Person;
  t: Tx;
  onBack: () => void;
  onMove: (to: CategoryId) => void;
  onDispute: () => void;
  onResolve: () => void;
};

// The effect of the move on one category, as a short block that fits a phone.
function EffectRow({ state, id, change }: { state: State; id: CategoryId; change: number }) {
  const now = totals(state, id);
  const left = now.left - change;
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
      <Box>
        <Typography variant="subtitle2" component="p">
          {nameOf(state, id)}
        </Typography>
        <Typography variant="body2">
          {usd(now.spent)} → {usd(now.spent + change)} of {usd(now.budget)}
        </Typography>
        {now.waiting > 0 && (
          <Typography variant="caption" component="p">
            {usd(now.waiting)} still waiting. If confirmed: {leftText(left - now.waiting)}
          </Typography>
        )}
      </Box>
      <Left left={left} />
    </Box>
  );
}

export default function TransactionPage({ state, viewer, t, onBack, onMove, onDispute, onResolve }: Props) {
  const [to, setTo] = useState<CategoryId | null>(null);
  const [saved, setSaved] = useState<{ from: string; to: string } | null>(null);
  const waiting = isWaiting(t);
  const counted = waiting ? 0 : t.amount;
  const target = to ? totals(state, to) : null;
  const worse = target && counted > 0 && target.left - counted < 0;

  const side = (
    <>
          <Box component="section" aria-labelledby="details-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="details-title">
              Details
            </Typography>
            <Typography variant="h5" component="p">
              {usd(t.amount)}
            </Typography>
            <Line label="Date" value={`${t.date} 2026`} />
            <Line label="Added by" value={t.addedBy} />
            <Line label="Category" value={nameOf(state, t.category)} />
            <Line label="Counts in totals" value={waiting ? 'Not yet' : 'Yes'} />
            {t.amount > LIMIT && <Line label="Confirmed by" value={t.confirmedBy.join(' and ') || 'Nobody yet'} />}
          </Box>

          <Divider />

          <Permissions viewer={viewer} />
    </>
  );

  return (
    <TwoColumns side={side}>
        <Box>
          <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ ml: -1, mb: 2 }}>
            Back to overview
          </Button>
          <Typography variant="h4" component="h1" gutterBottom>
            {t.title}
          </Typography>
          <StatusChips t={t} viewer={viewer} chip />
        </Box>

        {saved && (
          <Alert id="moved" severity="success" role="status" sx={{ scrollMarginTop: 16 }}>
            Moved from {saved.from} to {saved.to}. The monthly total has not changed.
          </Alert>
        )}
        {t.hint && (
          <Alert severity="warning">
            {t.hint} There is no dining category, so choose the closest one.
          </Alert>
        )}
        {t.dispute && (
          <Alert id="disputed" severity="warning" sx={{ scrollMarginTop: 16 }}>
            <b>{t.dispute.by}</b> disputed this: {t.dispute.reason.toLowerCase()}.
          </Alert>
        )}

        <Block title="Correct the category" meta={`Now in ${nameOf(state, t.category)}`}>
          <Typography variant="body2">
            Choose where it belongs to see the effect before saving. Either of you can do this.
          </Typography>
          <FormControl>
            <FormLabel id="move-group" sx={{ color: 'text.primary', fontWeight: 600 }}>
              Move to
            </FormLabel>
            <RadioGroup
              aria-labelledby="move-group"
              value={to ?? ''}
              onChange={(e) => {
                setTo(e.target.value as CategoryId);
                setSaved(null);
              }}
              sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2 }}
            >
              {state.categories.filter((c) => c.id !== t.category).map((c) => (
                <FormControlLabel key={c.id} value={c.id} control={<Radio />} label={`${c.name} · ${leftText(totals(state, c.id).left)}`} />
              ))}
            </RadioGroup>
          </FormControl>

          {to && (
            <Part label="Effect of moving it">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box>
                  <EffectRow state={state} id={t.category} change={-counted} />
                  <EffectRow state={state} id={to} change={counted} />
                </Box>
              {waiting && <Alert severity="info">This payment is still waiting, so spending totals do not change yet.</Alert>}
              {worse && target && (
                <Alert severity="warning">
                  {target.left < 0
                    ? `${nameOf(state, to)} is already over budget. This makes it ${usd(target.left - counted)} over.`
                    : `This puts ${nameOf(state, to)} ${usd(target.left - counted)} over budget.`}{' '}
                  You can still save if that is where it belongs.
                </Alert>
              )}
                <Typography variant="body2">Monthly total stays {usd(totals(state).spent)}.</Typography>
              </Box>
            </Part>
          )}
        </Block>

        {/* One action group, at the end. */}
        <Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {to && (
              <Button
                variant="contained"
               
                size="large" fullWidth
                onClick={() => {
                  setSaved({ from: nameOf(state, t.category), to: nameOf(state, to) });
                  onMove(to);
                  setTo(null);
                }}
              >
                Move to {nameOf(state, to)}
              </Button>
            )}
            {!to && saved && (
              <Button variant="contained" size="large" fullWidth onClick={onBack}>
                Back to overview
              </Button>
            )}
            {t.dispute ? (
              <Button color="secondary" variant="outlined" size="large" fullWidth onClick={onResolve}>
                Open the dispute
              </Button>
            ) : (
              <Button color="secondary" variant="outlined" size="large" fullWidth startIcon={<FlagOutlinedIcon />} onClick={onDispute}>
                Mark as disputed
              </Button>
            )}
            {waiting && !t.dispute && (
              <Button fullWidth onClick={onResolve}>
                Go to confirmation
              </Button>
            )}
            {to && (
              <Button fullWidth onClick={() => setTo(null)}>
                Cancel
              </Button>
            )}
          </Box>
          {!t.dispute && <Typography variant="caption" component="p" sx={{ mt: 1 }}>Either of you can dispute a payment.</Typography>}
        </Box>
    </TwoColumns>
  );
}
