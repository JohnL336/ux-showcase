// Frame 4: the appointments in time order, with what is confirmed and what still depends on what.
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import {
  blocked, hasResult, INFO, isDone, KINDS, now, resultsDue, shareKey, SLOTS, timeOf, when,
  type Appts, type Kind, type Picks, type Stage,
} from './data';
import { Heading, Line, StatusChip, type Status } from './parts';
import Block from './Block';
import TwoColumns from './TwoColumns';

type Props = {
  appts: Appts;
  stage: Stage;
  shared: string[];
  uploads: number;
  reminders: Record<Kind, boolean>;
  busy: boolean;
  askedLab: boolean;
  keptTime: boolean;
  onChange: (kind: Kind) => void;
  onReminder: (kind: Kind, on: boolean) => void;
  onSharing: () => void;
  onUpload: () => void;
  onAskLab: () => void;
  onKeep: () => void;
  onPlan: () => void;
};

export default function TimelinePage(props: Props) {
  const { appts, stage, shared, busy } = props;
  const requested = KINDS.some((k) => appts[k].booked || appts[k].ask);

  if (!requested) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Heading title="Appointment timeline" />
        <Alert severity="info">Nothing has been requested yet, so there is nothing confirmed to show.</Alert>
        <Box>
          <Button variant="contained" size="large" onClick={props.onPlan}>
            Plan appointments
          </Button>
        </Box>
      </Box>
    );
  }

  const confirmed = KINDS.filter((k) => appts[k].booked).length;
  const blood = appts.blood.booked;
  const specialist = appts.specialist.booked;
  const picks: Picks = { blood, ultrasound: appts.ultrasound.booked };
  const examsBooked = !!blood && !!picks.ultrasound;
  // The ultrasound is held but the examination before it is not.
  const orderProblem = !busy && !!picks.ultrasound && !blood;

  const needs = [
    { label: 'Blood result available', ok: hasResult('blood', appts, stage), note: blood ? (stage === 'late' ? 'late, no new time from the lab' : `expected from about ${when(resultsDue(blood))}`) : 'blood test not booked' },
    { label: 'Ultrasound report available', ok: hasResult('ultrasound', appts, stage), note: picks.ultrasound ? `right after ${timeOf(picks.ultrasound)}` : 'ultrasound not booked' },
    { label: 'Dr. Marsh may see the blood result', ok: shared.includes(shareKey('specialist', 'blood')), note: 'sharing is off' },
    { label: 'Dr. Marsh may see the ultrasound report', ok: shared.includes(shareKey('specialist', 'ultrasound')), note: 'sharing is off' },
  ];
  const ready = needs.every((n) => n.ok);

  // Appointments and the expected blood result, in time order.
  const timeOfKind = (k: Kind) => {
    const id = appts[k].booked ?? appts[k].ask?.slot;
    return id ? SLOTS[id].time : Number.MAX_SAFE_INTEGER;
  };
  const rows: { kind: Kind | 'result'; time: number }[] = KINDS.map((kind) => ({ kind, time: timeOfKind(kind) }));
  if (blood) rows.push({ kind: 'result', time: resultsDue(blood) });
  rows.sort((a, b) => a.time - b.time);

  const side = (
    <Box component="section" aria-labelledby="sum-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography variant="h6" component="h2" id="sum-title">
        Summary
      </Typography>
      <Line label="Confirmed" value={`${confirmed} of 3`} />
      {KINDS.map((k) => {
        const id = appts[k].booked;
        return <Line key={k} label={INFO[k].name} value={id ? timeOf(id) : 'Not booked'} />;
      })}
      <Typography variant="caption">Suggested or requested times are not bookings until the provider confirms.</Typography>
    </Box>
  );

  return (
    <TwoColumns side={side}>
        <Heading title="Appointment timeline">
          {confirmed} of 3 confirmed. Today in this prototype: {when(now(stage, appts))}.
        </Heading>

        <Box aria-live="polite" sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignSelf: 'stretch', '&:empty': { display: 'none' } }}>
          {busy && <Alert severity="info">Waiting for the providers to answer, one by one.</Alert>}
          {!busy && KINDS.filter((k) => appts[k].ask?.state === 'failed').map((k) => {
            const { booked, ask } = appts[k];
            return (
              <Alert key={k} severity="error">
                <AlertTitle>{INFO[k].name}: {timeOf(ask!.slot)} was taken</AlertTitle>
                {booked ? `Your booking on ${timeOf(booked)} is still yours.` : 'This appointment is not booked.'} Nothing else was cancelled.
                <Box sx={{ mt: 2 }}>
                  <Button variant="contained" onClick={() => props.onChange(k)}>
                    Choose another time
                  </Button>
                </Box>
              </Alert>
            );
          })}
          {orderProblem && (
            <Alert severity="warning">
              Your ultrasound is booked, but the blood test that must come before it is not. Choose a blood test time; you will see first if the ultrasound has to move.
            </Alert>
          )}
          {stage === 'late' && blood && (
            <Alert severity="warning">
              <AlertTitle>The blood result is not here yet</AlertTitle>
              It normally takes 48 hours, so it was expected from about {when(resultsDue(blood))}. The lab has not given a new time.
              {specialist
                ? ` Your specialist booking (${timeOf(specialist)}) is still reserved, but it depends on this result.`
                : ' The specialist is not booked, and a new booking waits for the result.'}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Button variant="contained" disabled={props.askedLab} onClick={props.onAskLab}>
                  {props.askedLab ? 'Update requested' : 'Ask for an update'}
                </Button>
                {specialist === 's11' && (
                  <Button color="secondary" variant="outlined" disabled={busy} onClick={() => props.onChange('specialist')}>
                    See later times
                  </Button>
                )}
                {specialist && (
                  <Button disabled={props.keptTime} onClick={props.onKeep}>
                    {props.keptTime ? 'Keeping this time' : 'Keep my time'}
                  </Button>
                )}
                <Button onClick={props.onUpload}>Upload a result</Button>
              </Box>
              {props.keptTime && specialist && (
                <Typography sx={{ mt: 1 }}>We will remind you on the morning of the consultation if the result is still missing, so you can call the clinic or change the time.</Typography>
              )}
            </Alert>
          )}
          {stage === 'arrived' && <Alert severity="success">Both examination results are in.{ready ? ' Dr. Marsh can see both.' : ' Check sharing so Dr. Marsh can see them.'}</Alert>}
          {props.uploads > 0 && (
            <Alert severity="info">
              Outside results uploaded: {props.uploads}. They do not replace the requested examinations unless Dr. Marsh says so.
            </Alert>
          )}
        </Box>

        <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 3, alignSelf: 'stretch' }}>
          {rows.map((row) => {
            if (row.kind === 'result') {
              const arrived = hasResult('blood', appts, stage);
              return (
                <Box component="li" key="result" sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', border: '2px dashed', borderColor: 'primary.light', borderRadius: 2, p: 2 }}>
                  <ScienceOutlinedIcon color={arrived ? 'success' : stage === 'late' ? 'warning' : 'primary'} />
                  <Box>
                    <Typography variant="subtitle1" component="h2">
                      {arrived ? 'Blood result received' : stage === 'late' ? 'Blood result late' : `Blood result from about ${when(row.time)}`}
                    </Typography>
                    <Typography variant="body2">{arrived ? 'From Northgate Lab.' : 'A wait, not an appointment. The lab can be late.'}</Typography>
                  </Box>
                </Box>
              );
            }
            const kind = row.kind;
            const { booked, ask } = appts[kind];
            const done = isDone(kind, appts, stage);
            const status: Status = done ? 'done' : booked ? 'confirmed' : ask?.state ?? 'held';
            const shown = booked ?? ask?.slot;
            const wrongOrder = !busy && !done && booked && kind === 'specialist' && (!examsBooked || !!blocked(booked, picks));
            return (
              <Box component="li" key={kind}>
                <Block title={INFO[kind].name} meta={`${INFO[kind].provider} · ${INFO[kind].system}`} aside={<StatusChip status={status} />}>
                  <Typography variant="h5" component="p">{shown ? timeOf(shown) : 'No time chosen'}</Typography>

                  {booked && ask && (
                    <Typography variant="subtitle2" component="p">
                      {ask.state === 'requesting' && `Asking to move to ${timeOf(ask.slot)}. Your current time is kept until that is confirmed.`}
                      {ask.state === 'failed' && `The move to ${timeOf(ask.slot)} did not happen. The time above is still booked.`}
                      {ask.state === 'held' && `The move to ${timeOf(ask.slot)} has not been sent. The time above is still booked.`}
                    </Typography>
                  )}
                  {!booked && ask?.state === 'held' && (
                    <Typography variant="body2">{kind === 'specialist' && !examsBooked ? 'Held back until both examinations are confirmed.' : 'Not sent yet.'}</Typography>
                  )}
                  {wrongOrder && <Alert severity="warning">This booking no longer fits the order. Check the examination times.</Alert>}

                  {kind === 'specialist' && !done && (
                    <Box>
                      <Typography variant="subtitle2" component="h3" gutterBottom>
                        {ready ? 'The consultation has what it needs' : booked ? 'Reserved, but it depends on:' : 'The consultation depends on:'}
                      </Typography>
                      {needs.map((n) => (
                        <Box key={n.label} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', py: 0.25 }}>
                          {n.ok ? <CheckCircleIcon color="success" fontSize="small" /> : <RadioButtonUncheckedIcon color="primary" fontSize="small" />}
                          <Typography variant="body2">
                            {n.label}
                            {n.ok ? '' : ` (${n.note})`}
                          </Typography>
                        </Box>
                      ))}
                      <Button onClick={props.onSharing} sx={{ mt: 1 }}>
                        Manage sharing
                      </Button>
                    </Box>
                  )}

                  {!done && booked && (
                    <FormControlLabel
                      sx={{ mr: 0 }}
                      control={<Switch checked={props.reminders[kind]} onChange={(e) => props.onReminder(kind, e.target.checked)} />}
                      label="Remind me 1 day and 2 hours before"
                    />
                  )}
                  {!done && (
                    <Button color="secondary" variant="outlined" fullWidth disabled={busy} onClick={() => props.onChange(kind)}>
                      {booked ? 'Change time' : 'Choose a time'}
                    </Button>
                  )}
                </Block>
              </Box>
            );
          })}
        </Box>
    </TwoColumns>
  );
}
