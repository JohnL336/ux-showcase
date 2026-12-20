import { Fragment } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import RemoveIcon from '@mui/icons-material/Remove';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { GROUPS, PERMISSIONS, ROLES } from './data';
import TwoColumns from './TwoColumns';

const narrow = { px: { xs: 0.5, sm: 2 }, width: { xs: 52, sm: 90 } };
const first = { pl: 0, pr: 1 };

// What each role can do. Read only. The columns are narrow enough to fit a phone without scrolling.
function RolesPage() {
  const side = (
    <Box component="section" aria-labelledby="inherit-title">
      <Typography variant="h6" component="h2" id="inherit-title" gutterBottom>
        How permissions work
      </Typography>
      <Typography variant="body2" sx={{ mb: 2 }}>
        People inherit these from their role. To give someone more or less, change their role.
      </Typography>
      <Typography variant="body2">External people can also have single permissions switched off, and some are always off for them.</Typography>
    </Box>
  );

  return (
    <TwoColumns side={side}>
      <Typography variant="h4" component="h1">
        Role permissions
      </Typography>
      <Table aria-label="What each role can do">
        <TableHead>
          <TableRow>
            <TableCell sx={first}>Permission</TableCell>
            {ROLES.map((r) => (
              <TableCell key={r} align="center" sx={narrow}>
                {r}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {GROUPS.map((group) => (
            <Fragment key={group}>
              <TableRow>
                <TableCell colSpan={4} component="th" scope="colgroup" sx={{ ...first, pt: 3 }}>
                  <Typography variant="subtitle2" component="span">
                    {group}
                  </Typography>
                </TableCell>
              </TableRow>
              {PERMISSIONS.filter((p) => p.group === group).map((p) => (
                <TableRow key={p.id}>
                  <TableCell component="th" scope="row" sx={first}>
                    <Typography variant="body2">{p.label}</Typography>
                    <Typography variant="caption" component="p">
                      {p.description}
                      {p.neverExternal && ' Never for external people.'}
                    </Typography>
                  </TableCell>
                  {ROLES.map((r) => (
                    <TableCell key={r} align="center" sx={narrow}>
                      {p.roles.includes(r) ? (
                        <CheckIcon color="success" titleAccess={`${r}: yes`} />
                      ) : (
                        <RemoveIcon color="disabled" titleAccess={`${r}: no`} />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </TwoColumns>
  );
}

export default RolesPage;
