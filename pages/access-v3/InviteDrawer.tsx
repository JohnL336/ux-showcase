import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { UNKNOWN } from './data';
import type { InviteStatus } from './data';

type Props = {
  open: boolean;
  status: InviteStatus;
  asked: boolean;
  onClose: () => void;
  onStatus: (status: InviteStatus) => void;
  onAsk: () => void;
};

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="subtitle2" component="p">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>{value}</Typography>
    </Box>
  );
}

// The details of the invitation Chris does not recognise. One column, read from top to bottom.
function InviteDrawer({ open, status, asked, onClose, onStatus, onAsk }: Props) {
  const revoked = status === 'revoked';
  return (
    <Drawer anchor="right" open={open} onClose={onClose} slotProps={{ paper: { role: 'dialog', 'aria-label': 'Workspace invitation', sx: { width: { xs: '100%', sm: 460 } } } }}>
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" component="h2">
            Workspace invitation
          </Typography>
          <IconButton aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Alert severity={revoked ? 'error' : 'warning'}>
          {revoked ? 'Revoked. The link no longer works. This person never got in.' : 'Not accepted yet. This person cannot see anything right now.'}
        </Alert>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Fact label="Invited email" value={UNKNOWN.email} />
          <Fact label="Invited by" value={`${UNKNOWN.invitedBy}, ${UNKNOWN.sent}`} />
          <Fact label="Invited as" value={UNKNOWN.invitedAs} />
          {!revoked && <Fact label="Link works until" value={UNKNOWN.linkEnds} />}
        </Box>

        <Divider sx={{ borderColor: '#a9cbe0' }} />

        <Box>
          <Typography variant="subtitle1" component="h3">
            {revoked ? 'What they would have reached' : 'What they could reach if they accept'}
          </Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>The whole workspace, not only this project.</Typography>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {UNKNOWN.reach.map((r) => (
              <Box component="li" key={r.name} sx={{ display: 'flex', gap: 1, py: 1, '&:not(:last-of-type)': { borderBottom: 1, borderColor: 'divider' } }}>
                <CheckIcon aria-hidden fontSize="small" sx={{ color: 'primary.dark' }} />
                <Box>
                  <Typography variant="subtitle2" component="p">
                    {r.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {r.detail}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
          <Typography variant="caption" component="p" sx={{ mt: 2 }}>Not included: {UNKNOWN.noReach}</Typography>
        </Box>

        {asked && (
          <Alert severity="info">
            Sent to Morgan: “Did you invite {UNKNOWN.email}? Who is it for?”
            {!revoked && ' The link still works while you wait.'}
          </Alert>
        )}

        <Divider sx={{ borderColor: '#a9cbe0' }} />

        {/* The actions of the drawer are together, at the end. */}
        {!revoked && (
          <Typography variant="body2">
            There may be a good reason for this invitation. Revoking it stops the link and changes nothing about {UNKNOWN.invitedBy}’s access. It can be sent again later.
          </Typography>
        )}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {!revoked && status === 'pending' && (
            <Button variant="contained" onClick={() => onStatus('expected')}>
              Accept
            </Button>
          )}
          <Button variant="outlined" onClick={onAsk} disabled={asked}>
            {asked ? 'Morgan asked' : 'Ask Morgan'}
          </Button>
          {!revoked && (
            <Button color="error" variant="text" onClick={() => onStatus('revoked')}>
              Revoke
            </Button>
          )}
        </Box>
      </Box>
    </Drawer>
  );
}

export default InviteDrawer;
