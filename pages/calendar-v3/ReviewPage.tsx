import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { INVITES, KIND_LABEL, clashes, heldSlot, outcome, range } from './data';
import type { Choices } from './data';
import { Letter } from './parts';
import SideRail from './SideRail';
import TwoColumns from './TwoColumns';

// Step 3: read every reply before anything is sent.
function ReviewPage({ choices, onSend, onBack }: { choices: Choices; onSend: () => void; onBack: () => void }) {
  return (
    <TwoColumns side={<SideRail />}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Review before sending
        </Typography>
        <Typography>Nothing is sent until you press the button.</Typography>
      </Box>

      <Box>
        {INVITES.map((i) => {
          const c = choices[i.id]!;
          const held = heldSlot(i, c);
          const doubled = held ? clashes(i.id, held, choices) : [];
          return (
            <Box key={i.id} sx={{ display: 'flex', gap: 2, borderTop: 1, borderColor: 'divider', py: 2 }}>
              <Letter letter={i.letter} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle1" component="h2">
                  {i.title}: {KIND_LABEL[c.kind]}
                </Typography>
                <Typography variant="body2">{outcome(i, c)}</Typography>
                {c.note && <Typography variant="body2">Your note: “{c.note}”</Typography>}
                {doubled.length > 0 && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    Double-booked with {doubled.map((o) => `${o.title} (${range(o.start, o.end)})`).join(' and ')}
                  </Alert>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Button variant="contained" size="large" fullWidth onClick={onSend}>
          Send replies
        </Button>
        <Button fullWidth onClick={onBack}>
          Keep editing
        </Button>
      </Box>
    </TwoColumns>
  );
}

export default ReviewPage;
