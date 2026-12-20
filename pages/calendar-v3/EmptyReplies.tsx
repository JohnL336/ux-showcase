import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import SideRail from './SideRail';
import TwoColumns from './TwoColumns';

// The "Replies" menu item before every invitation has an answer.
function EmptyReplies({ onResolve }: { onResolve: () => void }) {
  return (
    <TwoColumns side={<SideRail />}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Replies
        </Typography>
        <Typography>Nothing to send yet. Answer all three invitations first.</Typography>
      </Box>
      <Button variant="contained" size="large" fullWidth onClick={onResolve}>
        Resolve conflicts
      </Button>
    </TwoColumns>
  );
}

export default EmptyReplies;
