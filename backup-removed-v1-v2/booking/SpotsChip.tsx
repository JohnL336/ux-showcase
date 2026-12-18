import Chip from '@mui/material/Chip';

// The small availability label. "warning" is the amber one for classes that are nearly full.
function SpotsChip({ label, warning = false }: { label: string; warning?: boolean }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        fontWeight: 500,
        width: 'fit-content',
        justifySelf: 'start',
        bgcolor: warning ? 'warning.light' : '#eeeee8',
        color: warning ? 'warning.main' : 'text.primary',
      }}
    />
  );
}

export default SpotsChip;
