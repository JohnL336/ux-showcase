import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Chip from '@mui/material/Chip';
import type { Status } from './meetingData';

// Two looks only: outlined = nobody has checked it yet, filled = a person checked it.
// The icon and the words differ too, so the meaning does not depend on colour alone.
function StatusChip({ status }: { status: Status }) {
  if (status === 'ai') {
    return <Chip size="small" color="secondary" icon={<AutoAwesomeIcon />} label="AI draft" />;
  }
  return <Chip size="small" color="primary" icon={<CheckCircleIcon />} label={status === 'edited' ? 'Edited by you' : 'Verified'} />;
}

export default StatusChip;
