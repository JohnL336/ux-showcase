import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { billLine, type BillDetails } from './billDetails';
import { money, people, type Split, type TipPayer } from './split';

const owesStyle = { fontSize: { xs: 16, sm: 20 }, fontWeight: 800, whiteSpace: 'nowrap' };
const totalStyle = { fontSize: { xs: 18, sm: 22 }, fontWeight: 800, py: 2, borderBottom: 0 };

// One circle colour per person, in the order Sam, Maya, Leo, Nina.
const avatarTints = ['butter', 'lavender', 'mint', 'peach'] as const;

// A large amount with a small "$" and small cents.
function Amount({ cents }: { cents: number | undefined }) {
  const text = money(cents);
  if (cents === undefined) return text;
  const [whole, decimals] = text.slice(1).split('.');
  const small = { fontSize: '0.7em', fontWeight: 600 };
  return (
    <>
      <Box component="span" sx={{ ...small, mr: '2px' }}>
        $
      </Box>
      {whole}
      <Box component="span" sx={small}>
        .{decimals}
      </Box>
    </>
  );
}

// The table, total and note. Used both on the page and in the review popup.
function SplitTable({ split, payer, details }: { split: Split | null; payer: TipPayer; details: BillDetails }) {
  const tipNote = payer === 'Split equally' ? 'The tip is split equally.' : `${payer} covers the full tip.`;
  // Everyone except the person who paid sends them their share.
  const paybacks = split?.rows.filter((row) => row.name !== details.paidBy && row.owes > 0) ?? [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ bgcolor: 'dinnerTints.butter', borderRadius: '24px', px: { xs: 2, sm: 2.5 }, py: 2 }}>
        <Typography sx={{ fontWeight: 700 }}>{billLine(details)}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {details.paidBy} paid the restaurant.
        </Typography>
      </Box>

      <TableContainer sx={{ bgcolor: 'dinnerTints.grey', borderRadius: '24px', px: { xs: 0.5, sm: 1.5 } }}>
        <Table>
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
                <TableCell component="th" scope="row" sx={{ fontWeight: 600 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {/* Decoration only, and left out on phones to give the amounts room. */}
                    <Avatar
                      aria-hidden
                      sx={{ display: { xs: 'none', sm: 'flex' }, bgcolor: `dinnerTints.${avatarTints[index]}` }}
                    >
                      {name[0]}
                    </Avatar>
                    {name}
                  </Box>
                </TableCell>
                <TableCell align="right">{money(split?.rows[index].bill)}</TableCell>
                <TableCell align="right">{money(split?.rows[index].tip)}</TableCell>
                <TableCell align="right" sx={owesStyle}>
                  <Amount cents={split?.rows[index].owes} />
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell component="th" scope="row" colSpan={3} sx={totalStyle}>
                Total
              </TableCell>
              <TableCell align="right" sx={totalStyle}>
                <Amount cents={split?.total} />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="body2" sx={{ px: 1, color: 'text.secondary' }}>
        Bill {money(split?.bill)} + tip {money(split?.tip)}. {tipNote}
      </Typography>
      {paybacks.length > 0 && (
        <Typography
          variant="body2"
          sx={{ bgcolor: 'dinnerTints.mint', borderRadius: '20px', px: 2, py: 1.5, fontWeight: 700 }}
        >
          To pay back: {paybacks.map((row) => `${row.name} pays ${details.paidBy} ${money(row.owes)}`).join(' · ')}
        </Typography>
      )}
    </Box>
  );
}

export default SplitTable;
