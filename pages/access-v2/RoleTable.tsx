import { Fragment } from 'react';
import Checkbox from '@mui/material/Checkbox';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { GROUPS, PERMISSIONS, ROLES } from './data';
import GroupRow from './tableParts';

// What each role can do. Read only: these ticks are locked. On a narrow screen it scrolls sideways.
function RoleTable() {
  return (
    <TableContainer tabIndex={0} role="region" aria-label="Role permissions table">
      <Table aria-label="What each role can do" sx={{ minWidth: 560 }}>
        <TableHead>
          <TableRow>
            <TableCell>Permission</TableCell>
            {ROLES.map((r) => (
              <TableCell key={r} align="center">
                {r}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {GROUPS.map((group) => (
            <Fragment key={group}>
              <GroupRow title={group} columns={4} />
              {PERMISSIONS.filter((p) => p.group === group).map((p) => (
                <TableRow key={p.id}>
                  <TableCell component="th" scope="row">
                    <Typography>{p.label}</Typography>
                    <Typography variant="caption" component="p">
                      {p.description}
                      {p.neverExternal && ' Never for external people.'}
                    </Typography>
                  </TableCell>
                  {ROLES.map((r) => (
                    <TableCell key={r} align="center">
                      <Checkbox disabled checked={p.roles.includes(r)} slotProps={{ input: { 'aria-label': `${r}: ${p.label}` } }} sx={{ '&.Mui-checked.Mui-disabled': { color: 'primary.dark' } }} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default RoleTable;
