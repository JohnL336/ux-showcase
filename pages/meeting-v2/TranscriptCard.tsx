import { useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { personName, transcript } from './meetingData';

// Wraps every match of the search words in a highlight.
function highlight(text: string, query: string) {
  if (!query) return text;
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.split(new RegExp(`(${safe})`, 'gi')).map((part, index) =>
    index % 2 === 1 ? (
      <Box component="mark" key={index} sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', borderRadius: 0.5, px: 0.25 }}>
        {part}
      </Box>
    ) : (
      part
    ),
  );
}

// Closed at first: the transcript is long, and it is not needed to review the summary.
function TranscriptCard() {
  const [query, setQuery] = useState('');
  const words = query.trim();
  const matches = transcript.filter((l) => `${personName(l.speaker)} ${l.text}`.toLowerCase().includes(words.toLowerCase()));

  return (
    <Accordion disableGutters elevation={0} square={false} sx={{ bgcolor: 'transparent', '&::before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="transcript-body" id="transcript-title" sx={{ px: 0 }}>
        <Typography variant="h6" component="h2">
          Transcript
        </Typography>
      </AccordionSummary>
      <AccordionDetails id="transcript-body" sx={{ px: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          fullWidth
          placeholder="Search the transcript"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          slotProps={{
            htmlInput: { 'aria-label': 'Search the transcript' },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
        <Typography variant="caption" component="p" role="status">
          {words ? `Matching lines: ${matches.length}` : 'AI transcription · shortened sample · internal only'}
        </Typography>
        <Box tabIndex={0} role="region" aria-label="Transcript lines" sx={{ maxHeight: 320, overflowY: 'auto', pr: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {matches.map((l) => (
            <Box key={l.time}>
              <Typography variant="subtitle2" component="p">
                {l.time} · {personName(l.speaker)}
              </Typography>
              <Typography variant="body2">{highlight(l.text, words)}</Typography>
            </Box>
          ))}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

export default TranscriptCard;
