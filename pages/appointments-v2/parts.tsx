// Small pieces used on several screens.
import type { ReactNode } from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutlineOutlined';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

export type Status = 'suggested' | 'requesting' | 'confirmed' | 'failed' | 'held' | 'done';

// One "label: value" line.
export function Line({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography>{label}</Typography>
      <Typography sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );
}

// Status is always an icon plus words, never colour alone.
// Filled = a real, settled thing. Outlined = still waiting or only suggested.
export function StatusChip({ status }: { status: Status }) {
  if (status === 'confirmed') return <Chip size="small" color="primary" icon={<CheckCircleIcon />} label="Confirmed" />;
  if (status === 'done') return <Chip size="small" color="primary" icon={<TaskAltIcon />} label="Completed" />;
  if (status === 'failed') return <Chip size="small" color="error" icon={<ErrorOutlineIcon />} label="Not booked: time taken" />;
  if (status === 'requesting') return <Chip size="small" color="primary" icon={<CircularProgress size={14} />} label="Requesting…" />;
  if (status === 'held') return <Chip size="small" icon={<PauseCircleOutlineIcon />} label="Not requested yet" />;
  return <Chip size="small" color="primary" icon={<LightbulbOutlinedIcon />} label="Suggested · not booked" />;
}

type SlotProps = { title: string; chosen: boolean; why: string; onClick: () => void; children?: ReactNode };

// One bookable time. When it cannot be used, the reason is written inside.
export function SlotButton({ title, chosen, why, onClick, children }: SlotProps) {
  return (
    <ButtonBase
      disabled={!!why}
      aria-pressed={chosen}
      onClick={onClick}
      sx={{
        display: 'block', textAlign: 'left', p: 2, borderRadius: 1, border: 2,
        borderColor: chosen ? 'primary.main' : 'divider',
        borderStyle: why ? 'dashed' : 'solid',
        bgcolor: chosen ? 'primary.light' : 'background.paper',
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
      }}
    >
      <Typography sx={{ fontWeight: 600, color: why ? 'text.secondary' : 'text.primary' }}>
        {chosen ? '✓ ' : ''}
        {title}
      </Typography>
      {children && <Typography variant="caption" component="p">{children}</Typography>}
      {why && <Typography variant="caption" component="p" sx={{ mt: 0.5 }}>{why}</Typography>}
    </ButtonBase>
  );
}

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        {title}
      </Typography>
      {children && <Typography>{children}</Typography>}
    </Box>
  );
}
