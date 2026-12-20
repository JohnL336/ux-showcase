import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { formatDate } from './meetingData';
import type { SharedCopy } from './shareModel';

function Unchecked() {
  return <Chip size="small" color="secondary" label="AI draft" sx={{ ml: 1 }} />;
}

function Nothing({ what }: { what: string }) {
  return <Typography variant="body2">None included: no {what} has been checked yet.</Typography>;
}

// The page as the consultant sees it. It sits straight on the page, with one outline and nothing inside it.
function ConsultantPreview({ copy }: { copy: SharedCopy }) {
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: { xs: 2, sm: 4 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography variant="caption" component="p">
          Shared by Morgan Lee · view only
        </Typography>
        <Typography variant="h5" component="h3" sx={{ fontWeight: 700 }}>
          {copy.title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{copy.date}</Typography>
      </Box>

      <Box>
        <Typography variant="subtitle1" component="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Summary
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {copy.summary.map((text, index) => (
            <Typography component="li" key={index}>
              {text}
            </Typography>
          ))}
        </Box>
      </Box>

      {copy.actions && (
        <>
          <Divider />
          <Box>
            <Typography variant="subtitle1" component="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Action items ({copy.actions.length})
            </Typography>
            {copy.actions.length === 0 && <Nothing what="action item" />}
            <Box component="ul" sx={{ m: 0, pl: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {copy.actions.map((a) => (
                <Typography component="li" key={a.id}>
                  {a.task} · <strong>{a.owner}</strong> · due {formatDate(a.due)}
                  {!a.checked && <Unchecked />}
                </Typography>
              ))}
            </Box>
          </Box>
        </>
      )}

      {copy.questions && (
        <>
          <Divider />
          <Box>
            <Typography variant="subtitle1" component="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Open questions ({copy.questions.length})
            </Typography>
            {copy.questions.length === 0 && <Nothing what="question" />}
            <Box component="ul" sx={{ m: 0, pl: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {copy.questions.map((q) => (
                <Typography component="li" key={q.id}>
                  {q.text}
                  {!q.checked && <Unchecked />}
                </Typography>
              ))}
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}

export default ConsultantPreview;
