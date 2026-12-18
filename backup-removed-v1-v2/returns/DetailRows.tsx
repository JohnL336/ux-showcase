import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export type Row = { label: string; value: string; bold?: boolean };

// A list of "label, value" lines with a divider under each.
function DetailRows({ rows }: { rows: Row[] }) {
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {rows.map((row) => (
        <Box
          key={row.label}
          sx={{ display: 'grid', gridTemplateColumns: '112px minmax(0, 1fr)', py: '10px', borderBottom: 1, borderColor: 'divider' }}
        >
          <Typography component="dt" sx={{ color: 'text.secondary' }}>
            {row.label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: row.bold ? 700 : 400 }}>
            {row.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default DetailRows;
