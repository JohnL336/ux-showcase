import { useEffect, useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ScheduleIcon from '@mui/icons-material/Schedule';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { ARRIVE_EARLY, buildPlan, callProblem, freeTimes, range, recommended, space, time, usd } from './data';
import type { PlanId, Taken } from './data';
import Schedule from './Schedule';
import Timeline, { STRIPES } from './Timeline';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';

// A hold on the chosen spaces, counting down. It is for show: availability is checked again when you confirm.
function HoldTimer() {
  const [left, setLeft] = useState(600);
  useEffect(() => {
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);
  const clock = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  return (
    <Box role="timer" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
      <ScheduleIcon fontSize="small" color="primary" aria-hidden />
      <Typography variant="body2">
        {left > 0 ? `We are holding these spaces for you for ${clock}.` : 'The hold has ended. We check availability again when you confirm.'}
      </Typography>
    </Box>
  );
}

type Props = {
  planId: PlanId;
  length: number;
  taken: Taken[];
  onChoose: (id: PlanId) => void;
  onBack: () => void;
  onConfirm: () => void;
};

// Frame 2: the day as a schedule, with every conflict spelled out, and the price beside it.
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
        Change spaces
      </Button>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
          <Box component="section" aria-labelledby="day-title">
            <Typography variant="h5" component="h2" id="day-title" gutterBottom>
              {plan.title}
            </Typography>
            <Typography sx={{ mb: 4 }}>Your Wednesday, hour by hour.</Typography>
            <Schedule plan={plan} />
          </Box>

          {/* Everything that needs reading, together, under the schedule. */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {problems.map((text) => (
              <Alert key={text} severity="warning">
                {text}
              </Alert>
            ))}
            {gap && <Alert severity="warning">You have no seat from {range(gap.times)}.</Alert>}
            {plan.works && !gap && <Alert severity="success">No time conflicts: both calls are in a quiet space.</Alert>}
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
            {plan.blocked && <Alert severity="error">Part of this arrangement has just been booked. Choose another one.</Alert>}
            {best && !plan.blocked && best.id !== plan.id && (
              <Alert
                severity="info"
                action={
                  <Button color="inherit" size="small" onClick={() => onChoose(best.id)}>
                    Switch
                  </Button>
                }
              >
                Our pick is “{best.title}” for {usd(best.total)}.
              </Alert>
            )}
          </Box>

          {/* The chart is there for those who want it. */}
          <Accordion disableGutters square elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, '&::before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="chart-body" id="chart-head">
              <Typography variant="subtitle1" component="h3">
                See the day as a chart
              </Typography>
            </AccordionSummary>
            <AccordionDetails id="chart-body">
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
              {(plan.blocked || plan.lines.some((l) => l.space === 'room')) && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                  <Box aria-hidden sx={{ width: 24, height: 16, background: STRIPES, borderRadius: 0.5 }} />
                  <Typography variant="caption">Not booked</Typography>
                </Box>
              )}
            </AccordionDetails>
          </Accordion>

          <Divider />

          {/* The one button group of the page, at the end of the flow. */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {needsTick && (
              <FormControlLabel
                control={<Checkbox checked={understood} onChange={(e) => setAccepted(e.target.checked ? key : '')} />}
                label="I understand the warning and still want this"
              />
            )}
            <Button fullWidth variant="contained" size="large" disabled={!canConfirm} onClick={onConfirm}>
              Confirm booking · {usd(plan.total)}
            </Button>
            <Typography variant="caption">Availability is checked again when you press Confirm. You are only charged if everything is still free.</Typography>
          </Box>
        </Grid>

        {/* The narrow column only reports the price. It has no buttons. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box component="section" aria-label="Price summary" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Typography variant="h6" component="h2">
              Price before you confirm
            </Typography>
            {plan.lines.map((line) => (
              <Box key={line.label} sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
                <Box>
                  <Typography>{line.label}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {line.hours}
                  </Typography>
                </Box>
                <Typography>{usd(line.price)}</Typography>
              </Box>
            ))}
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography variant="h5" component="p">
                Total
              </Typography>
              <Typography variant="h5" component="p" sx={{ color: 'primary.main' }}>
                {usd(plan.total)}
              </Typography>
            </Box>
            {!plan.blocked && (
              <>
                <Divider />
                <HoldTimer />
              </>
            )}
            <Typography variant="caption">Desk and booth prices are per day (08:00–18:00), the room price is per 2-hour slot. Tax included, no booking fee, free cancellation until Tuesday 18:00.</Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ConfigurePage;
