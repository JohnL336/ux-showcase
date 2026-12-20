import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import type { ReactNode } from 'react';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { dividerOnPage } from './meetingTheme';

const steps = ['Review', 'Share', 'Shared'];

// "reachable" says which steps can be opened by clicking them. "onStep" opens one.
type Props = { step: number; reachable: boolean[]; onStep: (index: number) => void; children: ReactNode; onHome: () => void };

// The page around every screen: a white top bar with the brand and the three steps, then the content.
function AppShell({ step, reachable, onStep, children, onHome }: Props) {
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3, rowGap: 1.5, py: 1.5 }}>
          <ButtonBase onClick={onHome} sx={{ gap: 1, color: 'primary.main', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <GraphicEqIcon />
            <Typography variant="h6" component="span">
              recap
            </Typography>
          </ButtonBase>
          <Stepper activeStep={step === 2 ? 3 : step} aria-label="Sharing steps" sx={(theme) => ({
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
          <Avatar title="Signed in as Morgan Lee" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            ML
          </Avatar>
        </Box>
      </Box>

      <Box component="main" data-grid-sm="3" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {children}
      </Box>

      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2, borderColor: dividerOnPage }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. Nothing here is sent, shared or saved.
        </Typography>
      </Box>
    </Box>
  );
}

export default AppShell;
