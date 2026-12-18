import { alpha } from '@mui/material/styles';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

// A heading line inside a permission table. It is in a light tint of the main colour, not grey.
function GroupRow({ title, columns }: { title: string; columns: number }) {
  return (
    <TableRow sx={{ bgcolor: (t) => alpha(t.palette.primary.main, 0.14) }}>
      <TableCell colSpan={columns} component="th" scope="colgroup" sx={{ fontWeight: 600 }}>
        {title}
      </TableCell>
    </TableRow>
  );
}

export default GroupRow;
