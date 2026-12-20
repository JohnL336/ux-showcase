import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import StatusChip from './StatusChip';
import type { ActionItem, Status, SummaryPoint } from './meetingData';
import { stalePoint, suggestedText } from './meetingLogic';

type Props = {
  points: SummaryPoint[];
  status: Status;
  items: ActionItem[];
  onVerify: () => void;
  onSave: (points: SummaryPoint[]) => void;
  onUseSuggestion: () => void;
};

function SummaryCard({ points, status, items, onVerify, onSave, onUseSuggestion }: Props) {
  // The text being edited, or null when not editing.
  const [draft, setDraft] = useState<SummaryPoint[] | null>(null);
  const stale = stalePoint(points, items);

  function save() {
    if (!draft) return;
    // A rewritten point is the person's own wording, so it is no longer tied to an action item.
    const next = draft.map((p, i) => (p.text === points[i].text ? p : { id: p.id, text: p.text }));
    if (next.some((p, i) => p.text !== points[i].text)) onSave(next);
    setDraft(null);
  }

  return (
    <Box component="section" aria-labelledby="summary-title">
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Typography variant="h6" component="h2" id="summary-title">
          Summary
        </Typography>
        <StatusChip status={status} />
      </Box>

      {stale && draft === null && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" onClick={onUseSuggestion}>
              Update sentence
            </Button>
          }
        >
          One sentence no longer matches an item you changed. Suggested: “{suggestedText(stale, items)}”
        </Alert>
      )}

      {draft === null ? (
        <>
          <Box component="ul" sx={{ m: 0, pl: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {points.map((point) => (
              <Typography component="li" key={point.id} sx={stale?.id === point.id ? { fontWeight: 700, color: 'secondary.main' } : undefined}>
                {point.text}
              </Typography>
            ))}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 3 }}>
            {status === 'ai' && (
              <Button variant="outlined" startIcon={<CheckIcon />} aria-label="Confirm summary" onClick={onVerify} disabled={Boolean(stale)}>
                Confirm
              </Button>
            )}
            <Button startIcon={<EditOutlinedIcon />} onClick={() => setDraft(points)}>
              Edit summary
            </Button>
          </Box>
        </>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {draft.map((point, index) => (
            <TopField
              key={point.id}
              label={`Point ${index + 1}`}
              multiline
              value={point.text}
              onChange={(event) => setDraft(draft.map((p) => (p.id === point.id ? { ...p, text: event.target.value } : p)))}
            />
          ))}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button onClick={() => setDraft(null)}>Cancel</Button>
            <Button variant="contained" onClick={save} disabled={draft.some((p) => !p.text.trim())}>
              Save summary
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default SummaryCard;
