import { useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import StatusChip from './StatusChip';
import { formatDate, ME, people, personName } from './meetingData';
import type { ActionFields, ActionItem, SummaryPoint } from './meetingData';

type Props = {
  item: ActionItem;
  summary: SummaryPoint[];
  onClose: () => void;
  onSave: (fields: ActionFields) => void;
  onRestore: () => void;
};

function EditDrawer({ item, summary, onClose, onSave, onRestore }: Props) {
  const [fields, setFields] = useState<ActionFields>({ task: item.task, owner: item.owner, due: item.due });
  const changed = fields.task !== item.task || fields.owner !== item.owner || fields.due !== item.due;
  const ownerChanged = fields.owner !== item.owner;
  // Will the summary sentence about this task disagree with what is about to be saved?
  const inSummary =
    changed && summary.some((p) => p.itemId === item.id && (p.owner !== fields.owner || p.task !== fields.task.trim() || p.due !== fields.due));
  const set = (key: keyof ActionFields, value: string) => setFields({ ...fields, [key]: value });
  const { original } = item;

  return (
    <Drawer anchor="right" open onClose={onClose} slotProps={{ paper: { sx: { width: 520, maxWidth: '100%' }, role: 'dialog', 'aria-labelledby': 'edit-title' } }}>
      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          if (changed && fields.task.trim()) onSave({ ...fields, task: fields.task.trim() });
        }}
        sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', px: 4, py: 3 }}>
          <Box>
            <Typography variant="h5" component="h2" id="edit-title" gutterBottom>
              Edit action item
            </Typography>
            <StatusChip status={item.status} />
          </Box>
          <IconButton aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />

        <Box sx={{ flex: 1, overflowY: 'auto', px: 4, py: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* What was actually said, so the correction can be checked. */}
          <Box sx={{ borderLeft: 3, borderColor: 'primary.main', pl: 2 }}>
            <Typography variant="body1">
              <strong>{personName(item.source.speaker)}:</strong> “{item.source.quote}”
            </Typography>
            <Typography variant="caption">Transcript {item.source.time} · internal only</Typography>
          </Box>

          <TopField select label="Assigned to" value={fields.owner} onChange={(e) => set('owner', e.target.value)} slotProps={{ select: { displayEmpty: true } }}>
            {people.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
                {p.id === ME && ' (you)'} · {p.role}
              </MenuItem>
            ))}
            <MenuItem value="">Unassigned (not sure who)</MenuItem>
          </TopField>
          <TopField
            label="Task"
            multiline
            value={fields.task}
            onChange={(e) => set('task', e.target.value)}
            error={!fields.task.trim()}
            helperText={fields.task.trim() ? undefined : 'Describe the task.'}
          />
          <TopField type="date" label="Due date" value={fields.due} onChange={(e) => set('due', e.target.value)} />

          <Box>
            <Typography variant="subtitle1" component="p">
              Original AI version, always kept
            </Typography>
            <Typography variant="body2">{original.task}</Typography>
            <Typography variant="body2">
              {personName(original.owner)} · Due {formatDate(original.due)}
            </Typography>
            {item.status === 'edited' && (
              <Button variant="outlined" color="secondary" onClick={onRestore} sx={{ mt: 2 }}>
                Restore AI version
              </Button>
            )}
          </Box>

          <Box>
            <Typography variant="subtitle1" component="p">
              When you save
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              <Typography component="li" variant="body2">The item is marked “Edited by you” and counts as checked.</Typography>
              <Typography component="li" variant="body2">The AI’s version is kept, and the AI will not overwrite yours.</Typography>
              <Typography component="li" variant="body2">The recording and transcript do not change.</Typography>
              {ownerChanged && fields.owner && fields.owner !== ME && (
                <Typography component="li" variant="body2">{personName(fields.owner)} would be notified.</Typography>
              )}
              {inSummary && <Typography component="li" variant="body2">The summary mentions this task, so you will be asked to update that sentence.</Typography>}
            </Box>
          </Box>
        </Box>

        <Divider />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, px: 4, py: 2.5 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={!changed || !fields.task.trim()}>
            Save change
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}

export default EditDrawer;
