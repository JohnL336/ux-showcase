import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { ARRIVE_EARLY, buildPlan, callProblem, euro, freeTimes, planIds, range, recommended, space, time } from './data';
import type { Plan, PlanId, Taken } from './data';
import Heading from './Heading';
import Timeline, { STRIPES } from './Timeline';

function status(plan: Plan): { label: string; color: 'success' | 'warning' | 'error' | 'default' } {
  if (plan.blocked) return { label: 'No longer available', color: 'default' };
  if (plan.calls.some((c) => c.state === 'noisy')) return { label: 'Calls not quiet', color: 'warning' };
  if (!plan.works) return { label: 'Time conflict', color: 'error' };
  return { label: 'Both calls covered', color: 'success' };
}

type Props = {
  planId: PlanId;
  length: number;
  taken: Taken[];
  simulate: boolean;
  onSimulate: (on: boolean) => void;
  onChoose: (id: PlanId) => void;
  onBack: () => void;
  onConfirm: () => void;
};

// Frame 2: choose one space or a combination, check the day and the price.
function ConfigurePage({ planId, length, taken, simulate, onSimulate, onChoose, onBack, onConfirm }: Props) {
  const plan = buildPlan(planId, length, taken);
  const best = recommended(length, taken);
  // The "I understand" tick belongs to one arrangement and one call length.
  const key = `${planId}-${length}`;
  const [accepted, setAccepted] = useState('');
  const understood = accepted === key;
  const problems = plan.calls.map(callProblem).filter(Boolean);
  const tight = plan.calls.filter((c) => c.noBuffer && c.space === 'room');
  const { gap } = plan;
  // Only a plan with a desk and a separate place for calls means moving between them.
  const quietSpace = plan.lines.some((l) => l.space === 'desk') ? plan.lines.find((l) => l.space !== 'desk')?.space : undefined;
  const needsTick = !plan.blocked && (problems.length > 0 || gap !== undefined);
  const canConfirm = !plan.blocked && (!needsTick || understood);

  return (
    <Box>
      <Button color="secondary" startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 1 }}>
        Back to comparison
      </Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' }, gap: 2, alignItems: 'start' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <Card sx={{ p: 2.5 }}>
            <Heading id="arrangement-title">One space or a combination?</Heading>
            <RadioGroup aria-labelledby="arrangement-title" value={planId} onChange={(e) => onChoose(e.target.value as PlanId)} sx={{ gap: 1 }}>
              {planIds.map((id) => {
                const option = buildPlan(id, length, taken);
                const state = status(option);
                return (
                  <FormControlLabel
                    key={id}
                    value={id}
                    disabled={option.blocked}
                    control={<Radio />}
                    slotProps={{ typography: { component: 'div', sx: { flex: 1, minWidth: 0 } } }}
                    sx={{ m: 0, p: 1, border: 2, borderRadius: 1, borderColor: planId === id ? 'primary.main' : 'divider' }}
                    label={
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="h3">{option.title}</Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>
                            {option.short}
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            <Chip size="small" variant="outlined" color={state.color} label={state.label} />
                            {best?.id === id && <Chip size="small" color="primary" label="Recommended" />}
                            <Chip size="small" variant="outlined" label={id === 'room' ? 'Gap with no seat' : option.moves === 0 ? 'No moving' : `${option.moves} moves`} />
                          </Box>
                        </Box>
                        <Typography variant="h2" component="span">
                          {euro(option.total)}
                        </Typography>
                      </Box>
                    }
                  />
                );
              })}
            </RadioGroup>
          </Card>

          <Card sx={{ p: 2.5 }}>
            <Heading>Your Wednesday</Heading>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
              Coloured bars are the time you have booked. Dashed boxes are your video calls.
            </Typography>
            <Timeline
              length={length}
              rows={(['desk', 'booth', 'room'] as const)
                .filter((id) => plan.lines.some((l) => l.space === id))
                .map((id) => {
                  // Leave out anything somebody else has just taken.
                  const free = (start: number) => freeTimes(id, taken).some(([a, b]) => a <= start && start < b);
                  const booked = plan.lines.filter((l) => l.space === id && free(l.times[0]));
                  return {
                    key: id,
                    label: <Typography variant="body2">{space(id).name}</Typography>,
                    description: `${space(id).name}: booked ${booked.map((l) => l.hours).join(', ') || 'nothing'}`,
                    blocks: booked.map((l) => ({ times: l.times, color: space(id).color, text: '' })),
                  };
                })}
            />
            {/* The key is only needed when something is striped. */}
            {(plan.blocked || plan.lines.some((l) => l.space === 'room')) && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
                <Box aria-hidden sx={{ width: 22, height: 14, borderRadius: 0.5, border: '1px solid #cfd3d9', background: STRIPES }} />
                <Typography variant="caption">Not booked</Typography>
              </Box>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1.5 }}>
              {problems.map((text) => (
                <Alert key={text} severity="warning">
                  {text}
                </Alert>
              ))}
              {gap && <Alert severity="warning">You have no seat from {range(gap.times)}.</Alert>}
              {tight.map((c) => (
                <Alert key={c.number} severity="info">
                  Call {c.number} ends exactly when the room slot ends. If it runs late, you have to leave.
                </Alert>
              ))}
              {quietSpace && (
                <Alert severity="info">
                  Move to the {space(quietSpace).name.toLowerCase()} {ARRIVE_EARLY} minutes before each call, at {plan.calls.map((c) => time(c.times[0] - ARRIVE_EARLY)).join(' and ')}.
                </Alert>
              )}
              {plan.works && !gap && <Alert severity="success">No time conflicts: both calls are in a quiet space.</Alert>}
            </Box>
          </Card>
        </Box>

        <Card component="aside" aria-label="Price summary" sx={{ p: 2, position: { lg: 'sticky' }, top: { lg: 16 }, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="h2">Price before you confirm</Typography>
          {plan.lines.map((line) => (
            <Box key={line.label} sx={{ display: 'flex', gap: 1 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2">{line.label}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {line.hours}
                </Typography>
              </Box>
              <Typography variant="body2">{euro(line.price)}</Typography>
            </Box>
          ))}
          <Divider />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Typography variant="h2">Total</Typography>
            <Typography component="span" sx={{ fontSize: 30, fontWeight: 700, color: 'primary.main' }}>
              {euro(plan.total)}
            </Typography>
          </Box>
          {best && !plan.blocked && best.id !== plan.id && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {plan.total === best.total
                ? `Same price as “${best.title}”.`
                : `${euro(Math.abs(plan.total - best.total))} ${plan.total > best.total ? 'more' : 'less'} than “${best.title}” (${euro(best.total)}).`}
            </Typography>
          )}
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Assumed: desk and booth prices are per day (08:00–18:00), the room price is per 2-hour slot. Tax included, no booking fee, free cancellation until Tuesday 18:00.
          </Typography>

          {needsTick && (
            <FormControlLabel
              control={<Checkbox checked={understood} onChange={(e) => setAccepted(e.target.checked ? key : '')} />}
              label="I understand the warning and still want this"
              slotProps={{ typography: { variant: 'body2' } }}
              sx={{ alignItems: 'flex-start', m: 0 }}
            />
          )}
          {plan.blocked && <Alert severity="error">Part of this arrangement has just been booked. Choose another one.</Alert>}
          <Button variant="contained" size="large" fullWidth disabled={!canConfirm} onClick={onConfirm}>
            Confirm booking · {euro(plan.total)}
          </Button>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Availability is checked again when you press Confirm. You are only charged if everything is still free.
          </Typography>

          <Box sx={{ border: '1px dashed', borderColor: 'text.secondary', borderRadius: 1, p: 1.5 }}>
            <Typography variant="caption" sx={{ display: 'block', fontWeight: 600 }}>
              Prototype control (not part of the design)
            </Typography>
            <FormControlLabel
              control={<Switch checked={simulate} onChange={(e) => onSimulate(e.target.checked)} />}
              label="Someone else books first"
              slotProps={{ typography: { variant: 'body2' } }}
            />
          </Box>
        </Card>
      </Box>
    </Box>
  );
}

export default ConfigurePage;
