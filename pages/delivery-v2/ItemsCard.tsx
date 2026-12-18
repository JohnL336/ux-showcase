import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { ITEMS, usd } from './data';
import type { ItemId } from './data';

// The items in one table, each with its own "Cancel item" button, or "Restore item" once cancelled. On a narrow screen it scrolls sideways.
type Props = { cancelled: ItemId[]; onCancel: (id: ItemId) => void; onRestore: (id: ItemId) => void };

function ItemsCard({ cancelled, onCancel, onRestore }: Props) {
  return (
    <TableContainer tabIndex={0} role="region" aria-label="Items table">
      <Table aria-label="Items on your order" sx={{ minWidth: 520 }}>
        <TableHead>
          <TableRow>
            <TableCell>Item</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Price</TableCell>
            <TableCell align="right">
              <span style={{ position: 'absolute', left: -9999 }}>Cancel</span>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ITEMS.map((item) => {
            const gone = cancelled.includes(item.id);
            const text = gone ? { textDecoration: 'line-through', color: 'text.secondary' } : {};
            return (
              <TableRow key={item.id}>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* The pictures live in the folder public/delivery-pics. The name is beside it, so no alt text. */}
                    <Avatar variant="rounded" src={`${import.meta.env.BASE_URL}delivery-pics/${item.id}.jpg`} alt="" sx={{ width: 56, height: 56 }} />
                    <Typography sx={text}>{item.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  {gone ? (
                    <Chip size="small" color="error" label="Cancelled" />
                  ) : (
                    <Chip size="small" color={item.delayed ? 'warning' : 'success'} label={item.delayed ? 'Delayed' : 'Ready for delivery'} />
                  )}
                </TableCell>
                <TableCell align="right">
                  <Typography sx={text}>{usd(item.price)}</Typography>
                </TableCell>
                <TableCell align="right">
                  {gone ? (
                    <Button size="small" onClick={() => onRestore(item.id)} aria-label={`Restore item: ${item.name}`}>
                      Restore item
                    </Button>
                  ) : (
                    <Button size="small" color="error" onClick={() => onCancel(item.id)} aria-label={`Cancel item: ${item.name}`}>
                      Cancel item
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
          {/* The total is the last row. It counts only the items still on the order. */}
          <TableRow>
            <TableCell component="th" scope="row" colSpan={2}>
              <Typography variant="subtitle1" component="span" sx={{ fontWeight: 'bold' }}>
                {cancelled.length ? 'Total of remaining items' : 'Order total'}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="subtitle1" component="span" sx={{ fontWeight: 'bold' }}>
                {usd(ITEMS.filter((i) => !cancelled.includes(i.id)).reduce((sum, i) => sum + i.price, 0))}
              </Typography>
            </TableCell>
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default ItemsCard;
