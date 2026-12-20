import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import Chip from '@mui/material/Chip';
import { STATUS_LABEL } from './data';
import type { Status } from './data';

// Soft chips in the MUI role colours. The icon and the word say it too, not only the colour.
const look = {
  pending: { color: 'info', icon: <HourglassEmptyIcon /> },
  flagged: { color: 'warning', icon: <FlagOutlinedIcon /> },
  approved: { color: 'success', icon: <CheckCircleOutlinedIcon /> },
  rejected: { color: 'error', icon: <HighlightOffIcon /> },
} as const;

function StatusChip({ status }: { status: Status }) {
  const { color, icon } = look[status];
  return <Chip size="small" color={color} icon={icon} label={STATUS_LABEL[status]} />;
}

export default StatusChip;
