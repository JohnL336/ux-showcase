import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { dividerOnPage } from './coworkingTheme';
import type { ReactNode } from 'react';
import WorkspacesIcon from '@mui/icons-material/Workspaces';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';

const steps = ['Compare', 'Review', 'Confirmed'];

// "reachable" says which steps can be opened by clicking them. "onStep" opens one.
type Props = { step: number; title: string; children: ReactNode; footer?: ReactNode; onHome: () => void; reachable: boolean[]; onStep: (index: number) => void };

// Short text under the title, one for each step.
const intros = [
  'Add one space, or two to combine them. Your total and call check update as you go.',
  'Check your day and the total before you confirm.',
  'Your space is reserved. Here is where to be, and when.',
];

// The page around every screen: a white top bar with the brand and the three steps, the title, then the content.
// The footer at the very bottom holds the prototype notes.
function AppShell({ step, title, children, footer, onHome, reachable, onStep }: Props) {
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3, rowGap: 1.5, py: 1.5 }}>
          <ButtonBase onClick={onHome} sx={{ gap: 1, color: 'primary.main', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <WorkspacesIcon />
            <Typography variant="h6" component="span">
              deskwell
            </Typography>
          </ButtonBase>
          <Stepper activeStep={step === 2 ? 3 : step} aria-label="Booking steps" sx={(theme) => ({
            flex: { xs: '1 1 100%', sm: 1 },
            order: { xs: 3, sm: 0 },
            maxWidth: { sm: 460 },
            pb: { xs: 0.5, sm: 0 },
            // On a phone the labels sit under their circles, lined up on the left.
            [theme.breakpoints.down('sm')]: {
              alignItems: 'flex-start',
              '& .MuiStepLabel-root': { flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 },
              '& .MuiStepLabel-iconContainer': { pr: 0 },
              '& .MuiStepLabel-labelContainer': { textAlign: 'left' },
              // Keeps the joining line level with the middle of the 24px circles.
              '& .MuiStepConnector-root': { alignSelf: 'flex-start', mt: '12px' },
            },
          })}>
            {steps.map((label, i) => (
              <Step key={label} disabled={!reachable[i]}>
                <StepButton disabled={!reachable[i]} onClick={() => onStep(i)} aria-current={i === step ? 'step' : undefined}>
                  {label}
                </StepButton>
              </Step>
            ))}
          </Stepper>
          <Avatar title="Signed in as Alex" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            AL
          </Avatar>
        </Box>
      </Box>

      <Box component="main" data-grid-sm="3" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {title}
        </Typography>
        <Typography sx={{ mb: 5 }}>{intros[step]}</Typography>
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
