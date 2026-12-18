import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import { ARRIVE_EARLY, buildPlan, callProblem, usd, freeTimes, planIds, range, recommended, space, time } from './data';
import type { Plan, PlanId, Taken } from './data';
import Timeline, { STRIPES } from './Timeline';
import { mainPaper } from '../_v2/withV2Rules';
import { dividerOnPage } from './coworkingTheme';

// Filled = all good. Outlined = something to read first.
function status(plan: Plan): { label: string; good: boolean } {
  if (plan.blocked) return { label: 'No longer available', good: false };
  if (plan.calls.some((c) => c.state === 'noisy')) return { label: 'Calls not quiet', good: false };
  if (!plan.works) return { label: 'Time conflict', good: false };
  return { label: 'Both calls covered', good: true };
}

type Props = {
  planId: PlanId;
  length: number;
  taken: Taken[];
  onChoose: (id: PlanId) => void;
  onBack: () => void;
  onConfirm: () => void;
};

// Frame 2: choose one space or a combination, check the day, then confirm. The price is always visible beside it.
function ConfigurePage({ planId, length, taken, onChoose, onBack, onConfirm }: Props) {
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
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 4, ml: -1 }}>
        Back to comparison
      </Button>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
          <Box component="section" aria-labelledby="arrangement-title">
            <Typography variant="h6" component="h2" id="arrangement-title" gutterBottom>
              One space or a combination?
            </Typography>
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
                    sx={{
                      m: 0,
                      px: 1.75, // plus the 2px stroke = 16px of space at the sides
                      py: 0, // top and bottom come from the label below, so they can look equal
                      gap: 1,
                      alignItems: 'center',
                      borderRadius: 1,
                      // The chosen row gets a primary stroke. Hover shows a quiet stroke. The stroke is always 2px, so nothing jumps.
                      border: '2px solid',
                      borderColor: planId === id ? 'primary.main' : 'transparent',
                      '&:hover': option.blocked || planId === id ? undefined : { borderColor: 'divider' },
                    }}
                    label={
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', pt: 1, pb: 2 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="subtitle1" component="p">
                            {option.title}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            {option.short}
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            <Chip size="small" color={state.good ? 'success' : 'warning'} label={state.label} />
                            {best?.id === id && <Chip size="small" color="primary" label="Recommended" />}
                          </Box>
                        </Box>
                        <Typography variant="subtitle1" component="span">
                          {usd(option.total)}
                        </Typography>
                      </Box>
                    }
                  />
                );
              })}
            </RadioGroup>
          </Box>

          <Divider />

          <Box component="section" aria-labelledby="day-title">
            <Typography variant="h6" component="h2" id="day-title" sx={{ mb: 3 }}>
              Your Wednesday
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
                    label: <Typography>{space(id).name}</Typography>,
                    description: `${space(id).name}: booked ${booked.map((l) => l.hours).join(', ') || 'nothing'}`,
                    blocks: booked.map((l) => ({ times: l.times, color: space(id).color, text: '' })),
                  };
                })}
            />
            <Typography variant="caption" component="p" sx={{ mt: 2 }}>
              Coloured bars are the time you have booked. Dashed boxes are your video calls.
            </Typography>
            {/* The key is only needed when something is striped. */}
            {(plan.blocked || plan.lines.some((l) => l.space === 'room')) && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                <Box aria-hidden sx={{ width: 24, height: 16, background: STRIPES, borderRadius: 0.5 }} />
                <Typography variant="caption">Not booked</Typography>
              </Box>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
              {problems.map((text) => (
                <Alert key={text} severity="warning">
                  {text}
                </Alert>
              ))}
              {gap && (
                <Alert severity="warning">
                  You have no seat from {range(gap.times)}.
                </Alert>
              )}
              {plan.works && !gap && (
                <Alert severity="success">
                  No time conflicts: both calls are in a quiet space.
                </Alert>
              )}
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
              {plan.blocked && (
                <Alert severity="error">
                  Part of this arrangement has just been booked. Choose another one.
                </Alert>
              )}
            </Box>
          </Box>

          <Divider />

          {/* The one button group of the page, at the end of the flow. */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
            {needsTick && (
              <FormControlLabel
                control={<Checkbox checked={understood} onChange={(e) => setAccepted(e.target.checked ? key : '')} />}
                label="I understand the warning and still want this"
              />
            )}
            <Button variant="contained" size="large" disabled={!canConfirm} onClick={onConfirm}>
              Confirm booking · {usd(plan.total)}
            </Button>
            <Typography variant="caption">Availability is checked again when you press Confirm. You are only charged if everything is still free.</Typography>
          </Box>
        </Grid>

        {/* The narrow column only reports the price. It has no buttons. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box component="section" aria-label="Price summary" sx={{ display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Typography variant="h6" component="h2">
              Price before you confirm
            </Typography>
            {plan.lines.map((line) => (
              <Box key={line.label} sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
                <Box>
                  <Typography>{line.label}</Typography>
                  <Typography variant="caption">{line.hours}</Typography>
                </Box>
                <Typography>{usd(line.price)}</Typography>
              </Box>
            ))}
            <Divider sx={{ borderColor: dividerOnPage }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography variant="h5" component="p">
                Total
              </Typography>
              <Typography variant="h5" component="p" sx={{ color: 'primary.main' }}>
                {usd(plan.total)}
              </Typography>
            </Box>
            {best && !plan.blocked && best.id !== plan.id && (
              <Typography variant="body2">
                {plan.total === best.total
                  ? `Same price as “${best.title}”.`
                  : `${usd(Math.abs(plan.total - best.total))} ${plan.total > best.total ? 'more' : 'less'} than “${best.title}” (${usd(best.total)}).`}
              </Typography>
            )}
            <Typography variant="caption">Desk and booth prices are per day (08:00–18:00), the room price is per 2-hour slot. Tax included, no booking fee, free cancellation until Tuesday 18:00.</Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ConfigurePage;
