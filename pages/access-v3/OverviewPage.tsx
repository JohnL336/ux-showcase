import { useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ME, PERMISSIONS, ROLES, ROLE_HINT, UNKNOWN, can, wrapAtSign } from './data';
import type { InviteStatus, Member, Role } from './data';
import InviteDrawer from './InviteDrawer';
import TwoColumns from './TwoColumns';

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

// One line saying whether this person's access differs from their role.
function accessNote(m: Member) {
  const off = PERMISSIONS.filter((p) => p.roles.includes(m.role) && !can(m, p)).length;
  if (off) return `${m.role} role, ${off} ${off === 1 ? 'permission' : 'permissions'} off for ${m.name}`;
  return `From the ${m.role} role`;
}

// What needs a decision first, then the members, with a quiet summary beside them.
function OverviewPage({ members, search, onSearch, status, asked, log, onStatus, onAsk, onInvite, onRole, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const invited = members.filter((m) => m.pending).length;
  const wanted = search.trim().toLowerCase();
  const shown = members.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(wanted));
  const temporary = members.filter((m) => m.expires);
  const admins = members.filter((m) => m.role === 'Admin');

  const side = (
    <>
      <Box component="section" aria-labelledby="admins-title">
        <Typography variant="h6" component="h2" id="admins-title" gutterBottom>
          {admins.length} {admins.length === 1 ? 'admin' : 'admins'}
        </Typography>
        <Typography variant="body2">
          {new Intl.ListFormat('en-GB').format(admins.map((m) => (m.id === ME ? `${m.name} (you)` : m.name)))}.{' '}
          {admins.length === 1 ? 'Consider naming a second one.' : 'Admins can change or remove each other.'}
        </Typography>
      </Box>

      <Divider />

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

      <Divider />

      <Box component="section" aria-labelledby="activity-title">
        <Typography variant="h6" component="h2" id="activity-title" gutterBottom>
          Recent activity
        </Typography>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {log.map((line, i) => {
            const [what, when] = line.split(' · ');
            return (
              <li key={log.length - i}>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                  {wrapAtSign(what)}
                </Typography>
                <Typography variant="caption">{when}</Typography>
              </li>
            );
          })}
        </Box>
      </Box>
    </>
  );

  return (
    <TwoColumns side={side}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Members and access
        </Typography>
        <Typography>
          {members.length - invited} members{invited > 0 && `, ${invited} invited`}
        </Typography>
      </Box>

      {/* The one thing that needs a decision comes first. */}
      {status === 'pending' ? (
        <Alert severity="warning" sx={{ '& .MuiAlert-message': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' } }}>
          <Typography variant="subtitle1" component="p">
            Check a workspace invitation
          </Typography>
          {UNKNOWN.invitedBy} invited {wrapAtSign(UNKNOWN.email)}. It has not been accepted yet.{asked && ' You asked Morgan about it.'}
          <Box sx={{ mt: 1 }}>
            <Button variant="outlined" color="warning" onClick={() => setOpen(true)}>
              Review invitation
            </Button>
          </Box>
        </Alert>
      ) : (
        <Alert severity={status === 'revoked' ? 'error' : 'success'} sx={{ '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
          <Typography variant="subtitle1" component="p">
            {status === 'revoked' ? 'Invitation revoked' : 'Invitation accepted'}
          </Typography>
          {status === 'revoked' ? 'The unknown link no longer works.' : 'You accepted it. They have not joined yet.'}
          <Box sx={{ mt: 1 }}>
            <Button color="inherit" variant="outlined" onClick={() => setOpen(true)}>
              See details
            </Button>
          </Box>
        </Alert>
      )}

      <Button variant="contained" size="large" fullWidth onClick={onInvite}>
        Invite contractor
      </Button>

      <Box component="section" aria-labelledby="members-title">
        <Typography variant="h6" component="h2" id="members-title" sx={{ mb: 2 }}>
          Members
        </Typography>
        <TextField
          size="small"
          fullWidth
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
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
        <List disablePadding>
          {shown.map((m) => {
            const me = m.id === ME;
            return (
              <ListItem key={m.id} disableGutters divider sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: 2, py: 2 }}>
                <Box sx={{ display: 'flex', gap: 2, flex: 1, minWidth: 0 }}>
                  <Avatar aria-hidden sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                    {m.name[0]}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                      <Typography variant="subtitle1" component="h3">
                        {m.name}
                        {me && ' (you)'}
                      </Typography>
                      {m.external && <Chip size="small" color="secondary" label="External" />}
                      {m.pending && <Chip size="small" color="primary" label="Not accepted yet" />}
                    </Box>
                    <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                      {wrapAtSign(m.email)}
                    </Typography>
                    <Typography variant="caption" component="p">
                      {me ? 'You can’t change your own role' : accessNote(m)}
                      {m.expires && ` · Ends ${m.expires}`}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TextField
                    select
                    size="small"
                    value={m.role}
                    disabled={me}
                    onChange={(e) => onRole(m.id, e.target.value as Role)}
                    sx={{ width: { xs: 'auto', sm: 130 }, flex: { xs: 1, sm: 'none' } }}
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
                  {/* Your own row keeps the space, so the role boxes stay in one line. */}
                  <Button color="error" aria-label={`Remove ${m.name}`} onClick={() => onRemove(m.id)} sx={{ width: { xs: 96, sm: 96 }, visibility: me ? 'hidden' : 'visible' }}>
                    Remove
                  </Button>
                </Box>
              </ListItem>
            );
          })}
        </List>
        {shown.length === 0 && <Typography sx={{ mt: 2 }}>Nobody on this project matches “{search}”.</Typography>}
      </Box>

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
    </TwoColumns>
  );
}

export default OverviewPage;
