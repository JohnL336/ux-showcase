import { useState } from 'react';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TopField from '../_v2/TopField';
import {
  INFO, isDone, KINDS, planFor, resultsDue, slotsOf, SLOTS, stepsFor, timeOf, when,
  type Appts, type Kind, type Plan, type SlotId, type Stage,
} from './data';
import { SlotButton } from './parts';

type ChangeProps = {
  kind: Kind;
  appts: Appts;
  taken: SlotId[];
  stage: Stage;
  onClose: () => void;
  onSend: (plan: Plan) => void;
};

// Shows what a new time would do to the other appointments before anything changes.
export function ChangeDialog({ kind, appts, taken, stage, onClose, onSend }: ChangeProps) {
  const [slot, setSlot] = useState<SlotId | null>(null);
  const narrow = useMediaQuery(useTheme().breakpoints.down('sm'));
  const options = slotsOf(kind).map((id) => ({ id, ...planFor(id, appts, taken, stage) }));
  const plan = options.find((o) => o.id === slot)?.plan;
  const others = plan ? KINDS.filter((k) => k !== kind && appts[k].booked && appts[k].booked !== plan[k]) : [];
  const steps = plan ? stepsFor(plan, appts) : [];
  const current = appts.specialist.booked;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" fullScreen={narrow}>
      <DialogTitle>
        {appts[kind].booked ? 'Change time' : 'Choose a time'}: {INFO[kind].short}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gap: 1, mb: 2, pt: 1 }}>
          {options.map((o) => (
            <SlotButton key={o.id} title={timeOf(o.id)} chosen={slot === o.id} why={o.why} onClick={() => setSlot(o.id)} />
          ))}
        </Box>

        {!options.some((o) => o.plan) && (
          <Alert severity="info">
            There is no other time that works right now. Your bookings stay as they are. Contact {INFO[kind].provider} to ask for more openings.
          </Alert>
        )}

        {plan && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity={others.length ? 'warning' : 'info'}>
              {others.length
                ? `This also moves your ${others.map((k) => INFO[k].short).join(' and your ')}. Nothing has changed yet.`
                : 'No other booked appointment has to move. Nothing has changed yet.'}
            </Alert>
            {KINDS.map((k) => {
              const booked = appts[k].booked;
              return (
                <Box key={k}>
                  <Divider sx={{ mb: 1 }} />
                  <Typography variant="subtitle1">{INFO[k].name}</Typography>
                  <Typography>
                    {isDone(k, appts, stage)
                      ? `Completed ${timeOf(plan[k])}`
                      : booked === plan[k]
                        ? `Stays ${timeOf(plan[k])}`
                        : booked
                          ? <><b>Moves</b> from {timeOf(booked)} to <b>{timeOf(plan[k])}</b></>
                          : <><b>Will be requested</b> for <b>{timeOf(plan[k])}</b></>}
                  </Typography>
                </Box>
              );
            })}
            <Typography>
              {stage === 'late'
                ? 'The lab has given no new time for the blood result, so we cannot say it will be there by this consultation.'
                : `Blood result expected from about ${when(resultsDue(plan.blood))}, not guaranteed.`}
              {' '}Last appointment: {timeOf(plan.specialist)}
              {current && current !== plan.specialist
                ? SLOTS[plan.specialist].time > SLOTS[current].time ? ' (later than now).' : ' (earlier than now).'
                : '.'}
            </Typography>
            {steps.length > 1 && (
              <Typography variant="caption">
                Sent one at a time: {steps.map((s) => INFO[s.kind].short).join(', then ')}. If one is not available we stop there, and times you already hold stay booked.
              </Typography>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1, px: 3, pb: 3 }}>
        <Button size="large" onClick={onClose}>
          Close, no changes
        </Button>
        <Button size="large" variant="contained" disabled={!plan} onClick={() => plan && onSend(plan)}>
          {steps.length > 1 ? `Send ${steps.length} requests` : 'Send request'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function UploadDialog({ onClose, onSave }: { onClose: () => void; onSave: (kind: 'blood' | 'ultrasound', from: string) => void }) {
  const [kind, setKind] = useState<'blood' | 'ultrasound'>('blood');
  const [from, setFrom] = useState('');
  const [file, setFile] = useState('');
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Upload an outside result</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <TopField select label="Type of result" value={kind} onChange={(e) => setKind(e.target.value as 'blood' | 'ultrasound')}>
            <MenuItem value="blood">Blood test</MenuItem>
            <MenuItem value="ultrasound">Ultrasound</MenuItem>
          </TopField>
          <TopField label="Where it was done" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            <Button color="secondary" variant="outlined" startIcon={<UploadFileOutlinedIcon />} onClick={() => setFile('sample-result.pdf')}>
              Choose file
            </Button>
            <Typography>{file || 'No file chosen'}</Typography>
          </Box>
          <Typography variant="caption">Simulated: no real file is opened or sent. It stays private until you share it.</Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button size="large" onClick={onClose}>
          Cancel
        </Button>
        <Button size="large" variant="contained" disabled={!file || !from.trim()} onClick={() => onSave(kind, from.trim())}>
          Upload
        </Button>
      </DialogActions>
    </Dialog>
  );
}
