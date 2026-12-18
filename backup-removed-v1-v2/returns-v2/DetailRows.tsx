import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// All rows use body2. "minor" marks the less important rows (they are listed last): their values stay white, the important ones are primary.
export type Row = { label: string; value: string; minor?: boolean };

// A list of "label, value" lines with a divider under each.
function DetailRows({ rows }: { rows: Row[] }) {
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {rows.map((row) => (
        <Box
          key={row.label}
          sx={{
            display: 'grid',
            gridTemplateColumns: '112px minmax(0, 1fr)',
            py: '10px',
            borderBottom: 1,
            borderColor: 'rgba(255, 255, 255, 0.18)',
            '&:last-child': { borderBottom: 0 },
          }}
        >
          <Typography variant="body2" component="dt" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            {row.label}
          </Typography>
          {/* The values of the important rows are in the primary colour (lime on the dark paper). */}
          <Typography variant="body2" component="dd" sx={{ m: 0, color: row.minor ? 'inherit' : 'primary.main' }}>
            {row.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default DetailRows;
