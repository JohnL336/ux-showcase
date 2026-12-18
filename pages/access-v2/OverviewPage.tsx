import { accessSidePaper } from './accessSidePaper';
import { useState } from 'react';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import SearchIcon from '@mui/icons-material/Search';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { ME, PERMISSIONS, ROLES, ROLE_HINT, UNKNOWN, can, wrapAtSign } from './data';
import type { InviteStatus, Member, Role } from './data';
import InviteDrawer from './InviteDrawer';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  members: Member[];
  search: string;
  onSearch: (text: string) => void;
  status: InviteStatus;
  asked: boolean;
  log: string[];
  onStatus: (status: InviteStatus) => void;
  onAsk: () => void;
  onInvite: () => void;
  onRole: (id: string, role: Role) => void;
  onRemove: (id: string) => void;
};

// Lines the alert icon up with the middle of the title beside it.
const iconByTitle = { '& .MuiAlert-icon': { pt: '11px' } };

// One line saying whether this person's access differs from their role.
function accessNote(m: Member) {
  const off = PERMISSIONS.filter((p) => p.roles.includes(m.role) && !can(m, p)).length;
  if (off) return `${m.role} role, ${off} ${off === 1 ? 'permission' : 'permissions'} off for ${m.name}`;
  return `From the ${m.role} role`;
}

// Frame 1: what needs a decision first, then the members, with a quiet summary beside them.
function OverviewPage({ members, search, onSearch, status, asked, log, onStatus, onAsk, onInvite, onRole, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const invited = members.filter((m) => m.pending).length;
  const wanted = search.trim().toLowerCase();
  const shown = members.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(wanted));
  const temporary = members.filter((m) => m.expires);
  const admins = members.filter((m) => m.role === 'Admin');

  return (
    <>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} spacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
          {/* The one thing that needs a decision comes first. */}
          {status === 'pending' ? (
            <Alert severity="warning" sx={{ ...iconByTitle, '& .MuiAlert-message': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' } }}>
              {/* The button sits to the right of the text, and drops below it when there isn't room. */}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 1.5 }}>
                <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
                  <Typography variant="subtitle1" component="p">
                    Check a workspace invitation
                  </Typography>
                  {UNKNOWN.invitedBy} invited {wrapAtSign(UNKNOWN.email)}. It has not been accepted yet.{asked && ' You asked Morgan about it.'}
                </Box>
                <Button variant="text" color="warning" onClick={() => setOpen(true)}>
                  Review invitation
                </Button>
              </Box>
            </Alert>
          ) : (
            <Alert severity={status === 'revoked' ? 'error' : 'success'} sx={iconByTitle} action={<Button color="inherit" onClick={() => setOpen(true)}>See details</Button>}>
              <Typography variant="subtitle1" component="p">
                {status === 'revoked' ? 'Invitation revoked' : 'Invitation accepted'}
              </Typography>
              {status === 'revoked' ? 'The unknown link no longer works.' : 'You accepted it. They have not joined yet.'}
            </Alert>
          )}

          <Box component="section" aria-labelledby="members-title">
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
              <Box>
                <Typography variant="h6" component="h2" id="members-title">
                  Members
                </Typography>
                <Typography>
                  {members.length - invited} members{invited > 0 && `, ${invited} invited`}
                </Typography>
              </Box>
              <Button variant="contained" onClick={onInvite}>
                Invite contractor
              </Button>
            </Box>
            <TextField
              size="small"
              fullWidth
              placeholder="Search people by name or email"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              sx={{ maxWidth: { sm: 360 }, mb: 2 }}
              slotProps={{
                htmlInput: { 'aria-label': 'Search people' },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Box role="status" sx={{ position: 'absolute', left: -9999 }}>
              {wanted && `${shown.length} ${shown.length === 1 ? 'person' : 'people'} found`}
            </Box>
            {/* One table. On a narrow screen it scrolls sideways instead of squeezing. */}
            <TableContainer tabIndex={0} role="region" aria-label="Members table">
              <Table sx={{ minWidth: 600, '& th, & td': { px: 1.5 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Person</TableCell>
                    <TableCell sx={{ width: 170 }}>Role</TableCell>
                    <TableCell>Access</TableCell>
                    <TableCell sx={{ width: 56 }}>
                      <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
                        Remove
                      </Box>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {shown.map((m) => {
                    const me = m.id === ME;
                    return (
                      <TableRow key={m.id}>
                        <TableCell component="th" scope="row">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>{m.name[0]}</Avatar>
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                <Typography variant="subtitle1" component="p">
                                  {m.name}
                                  {me && ' (you)'}
                                </Typography>
                                {m.external && <Chip size="small" color="secondary" label="External" />}
                                {m.pending && <Chip size="small" color="primary" label="Not accepted yet" />}
                              </Box>
                              <Typography variant="caption" component="p" sx={{ whiteSpace: 'nowrap' }}>
                                {m.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            fullWidth
                            value={m.role}
                            disabled={me}
                            onChange={(e) => onRole(m.id, e.target.value as Role)}
                            slotProps={{ select: { renderValue: (v) => v as string, SelectDisplayProps: { 'aria-label': `Role for ${m.name}` } } }}
                          >
                            {ROLES.map((r) => (
                              <MenuItem key={r} value={r} disabled={r === 'Admin' && m.external}>
                                <Box>
                                  <Typography>{r}</Typography>
                                  <Typography variant="caption">{r === 'Admin' && m.external ? 'Not for external people' : ROLE_HINT[r]}</Typography>
                                </Box>
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{me ? 'You can’t change your own role' : accessNote(m)}</Typography>
                          <Typography variant={m.expires ? 'subtitle2' : 'caption'} component="p">
                            {m.expires ? `Ends ${m.expires}` : 'No end date'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {!me && (
                            <Tooltip title={m.pending ? 'Cancel invitation' : 'Remove from project'}>
                              <IconButton aria-label={`Remove ${m.name}`} onClick={() => onRemove(m.id)}>
                                <DeleteOutlineIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            {shown.length === 0 && <Typography sx={{ mt: 2 }}>Nobody on this project matches “{search}”.</Typography>}
          </Box>
        </Grid>

        {/* The narrow column only reports. It has no buttons. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box sx={{ ...accessSidePaper, display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Box component="section" aria-labelledby="admins-title">
              <Typography variant="h6" component="h2" id="admins-title" gutterBottom>
                {admins.length} {admins.length === 1 ? 'admin' : 'admins'}
              </Typography>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, mb: 2, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {admins.map((m) => (
                  <Box component="li" key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar aria-hidden sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                      {m.name[0]}
                    </Avatar>
                    <Typography variant="body2">
                      {m.name}
                      {m.id === ME && ' (you)'}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Typography variant="body2">{admins.length === 1 ? 'Consider naming a second one.' : 'Admins can change or remove each other.'}</Typography>
            </Box>

            <Divider sx={{ borderColor: '#a9cbe0' }} />

            <Box component="section" aria-labelledby="temporary-title">
              <Typography variant="h6" component="h2" id="temporary-title" gutterBottom>
                Temporary access
              </Typography>
              {temporary.length === 0 && <Typography variant="body2">Nobody has temporary access yet.</Typography>}
              {temporary.map((m) => (
                <Typography variant="body2" key={m.id}>
                  {m.name}’s access ends {m.expires}.
                </Typography>
              ))}
            </Box>

            <Divider sx={{ borderColor: '#a9cbe0' }} />

            <Box component="section" aria-labelledby="activity-title">
              <Typography variant="h6" component="h2" id="activity-title" gutterBottom>
                Recent activity
              </Typography>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {log.map((line, i) => {
                  const [what, when] = line.split(' · ');
                  return (
                    <li key={log.length - i}>
                      <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{wrapAtSign(what)}</Typography>
                      <Typography variant="caption">{when}</Typography>
                    </li>
                  );
                })}
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>

      {/* Each button at the bottom of the drawer does its job, then closes it. */}
      <InviteDrawer
        open={open}
        status={status}
        asked={asked}
        onClose={() => setOpen(false)}
        onStatus={(next) => {
          onStatus(next);
          setOpen(false);
        }}
        onAsk={() => {
          onAsk();
          setOpen(false);
        }}
      />
    </>
  );
}

export default OverviewPage;
