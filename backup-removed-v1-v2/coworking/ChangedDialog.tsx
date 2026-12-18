import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { buildPlan, callProblem, euro, planIds, range, takenText } from './data';
import type { Plan, PlanId, Taken } from './data';

type Props = {
  open: boolean;
  previous: Plan | null; // what Alex tried to book, as it was priced then
  taken: Taken[];
  length: number;
  onChoose: (id: PlanId) => void;
  onClose: () => void;
};

// Shown when something disappears between choosing and confirming.
function ChangedDialog({ open, previous, taken, length, onChoose, onClose }: Props) {
  if (!previous) return null;
  const latest = taken[taken.length - 1];
  const options = planIds
    .map((id) => buildPlan(id, length, taken))
    .filter((p) => !p.blocked)
    .sort((a, b) => Number(b.works) - Number(a.works) || Number(!!a.gap) - Number(!!b.gap) || a.total - b.total)
    .slice(0, 3);

  const compare = (total: number) => {
    const difference = total - previous.total;
    if (difference === 0) return 'same price';
    return `${euro(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'}`;
  };

  const describe = (option: Plan) => {
    if (!option.works) return option.calls.map(callProblem).filter(Boolean).join(' ');
    return option.gap ? `Both calls quiet, but no seat from ${range(option.gap.times)}.` : 'Both calls in a quiet space.';
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Availability changed</DialogTitle>
      <DialogContent>
        <Alert severity="error" sx={{ mb: 2 }}>
          {takenText[latest]} <b>Nothing has been booked and you have not been charged.</b>
        </Alert>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          You tried to book “{previous.title}” for {euro(previous.total)}. Pick another arrangement to review it before you confirm.
        </Typography>
        <List>
          {options.map((option) => (
            <ListItemButton key={option.id} onClick={() => onChoose(option.id)} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1, gap: 2 }}>
              <ListItemText
                primary={option.title}
                secondary={describe(option)}
                slotProps={{ primary: { sx: { fontWeight: 600 } }, secondary: { sx: { color: option.works && !option.gap ? 'success.main' : 'warning.main' } } }}
              />
              <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                <Typography variant="h3">{euro(option.total)}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {compare(option.total)}
                </Typography>
              </Box>
            </ListItemButton>
          ))}
        </List>
        {options.length === 0 && <Typography>Nothing else is free on this day.</Typography>}
      </DialogContent>
      <DialogActions>
        <Button color="secondary" onClick={onClose}>
          Back to my choices
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ChangedDialog;
