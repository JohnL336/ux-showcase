import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { dividerOnPage } from './coworkingTheme';
import type { ReactNode } from 'react';
import WorkspacesIcon from '@mui/icons-material/Workspaces';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';

const steps = ['Compare', 'Set up', 'Confirmed'];

type Props = { step: number; title: string; children: ReactNode; footer?: ReactNode; onHome: () => void };

// Short text under the title, one for each step.
const intros = [
  'Compare the three spaces for Wednesday: price, noise, screen and the hours each one is free.',
  'Pick one space or a combination. Check your day and the total price before you confirm.',
  'Your space is reserved. Here is where to be, and when.',
];

// The page around every screen: a rust top bar, the title, the three steps, then the content.
// The footer at the very bottom holds the prototype notes.
function AppShell({ step, title, children, footer, onHome }: Props) {
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 3, sm: 4, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 2 }}>
          <ButtonBase onClick={onHome} sx={{ gap: 1, color: 'inherit', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <WorkspacesIcon />
            <Typography variant="h6" component="span">
              deskwell
            </Typography>
          </ButtonBase>
          <Avatar title="Signed in as Alex" sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText' }}>
            AL
          </Avatar>
        </Box>
      </Box>

      <Box component="main" data-grid-sm="3" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {title}
        </Typography>
        <Typography sx={{ mb: 4 }}>{intros[step]}</Typography>
        <Stepper activeStep={step === 2 ? 3 : step} sx={{ maxWidth: 480, mb: 5 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {children}
      </Box>

      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2, borderColor: dividerOnPage }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. Menu items, calendar and payment do not work. Nothing is really booked or paid.
        </Typography>
        {footer}
      </Box>
    </Box>
  );
}

export default AppShell;
