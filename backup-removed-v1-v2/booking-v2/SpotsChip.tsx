import Chip from '@mui/material/Chip';

// The availability label: green (success) while there are spots left, disabled when the class is full.
function SpotsChip({ label, full = false }: { label: string; full?: boolean }) {
  return <Chip label={label} color={full ? 'default' : 'success'} disabled={full} />;
}

export default SpotsChip;
