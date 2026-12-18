import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { BillDetails } from './billDetails';
import { money, paybacksOf, people, type Split } from './split';

// Who owes what: one table, plain. It scrolls sideways on a narrow screen instead of squeezing.
export function OwesTable({ split }: { split: Split | null }) {
  return (
    <TableContainer tabIndex={0} role="region" aria-label="Who owes what table">
      <Table sx={{ minWidth: 380 }}>
        <TableHead>
          <TableRow>
            <TableCell>Person</TableCell>
            <TableCell align="right">Bill share</TableCell>
            <TableCell align="right">Tip</TableCell>
            <TableCell align="right">Owes</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {people.map((name, index) => (
            <TableRow key={name}>
              <TableCell component="th" scope="row">
                {name}
              </TableCell>
              <TableCell align="right">{money(split?.rows[index].bill)}</TableCell>
              <TableCell align="right">{money(split?.rows[index].tip)}</TableCell>
              <TableCell align="right">{money(split?.rows[index].owes)}</TableCell>
            </TableRow>
          ))}
          <TableRow sx={{ '& > *': { fontWeight: 700, borderBottom: 0 } }}>
            <TableCell component="th" scope="row" colSpan={3}>
              Total
            </TableCell>
            <TableCell align="right">{money(split?.total)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// Who pays whom.
export function PaybackTable({ split, details }: { split: Split | null; details: BillDetails }) {
  return (
    <TableContainer tabIndex={0} role="region" aria-label="Who pays whom table">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>From</TableCell>
            <TableCell>To</TableCell>
            <TableCell align="right">Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody sx={{ '& tr:last-child > *': { borderBottom: 0 } }}>
          {paybacksOf(split, details.paidBy).map((row) => (
            <TableRow key={row.name}>
              <TableCell component="th" scope="row">
                {row.name}
              </TableCell>
              <TableCell>{details.paidBy}</TableCell>
              <TableCell align="right">{money(row.owes)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// Both tables together, one under the other. Used in the review popup.
function SplitTable({ split, details }: { split: Split | null; details: BillDetails }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <OwesTable split={split} />

      {paybacksOf(split, details.paidBy).length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Typography variant="h5" component="h2">
            To pay back
          </Typography>
          <PaybackTable split={split} details={details} />
        </Box>
      )}
    </Box>
  );
}

export default SplitTable;
