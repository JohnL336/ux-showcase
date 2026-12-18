import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRICE, RENEWAL, TODAY, USED, assumptions, changes, confirmLabel, effectiveDate, monthsLabel, resumeDate } from './data';
import type { Choice, Months } from './data';
import AppShell from './AppShell';
import type { Shell } from './AppShell';
import DownloadFiles from './DownloadFiles';
import StorageMeter from './StorageMeter';

// Lets a divider run to both edges of the white paper, past its padding.
const fullWidth = { mx: { xs: -2.5, md: -4 } };

type Option = { value: string; title: string; text: string };
type OptionsProps = { id: string; label: string; value: string; options: Option[]; outlined?: boolean; onChange: (value: string) => void };

// A short list of radio buttons. Every option looks the same, so neither is pushed.
function Options({ id, label, value, options, outlined, onChange }: OptionsProps) {
  return (
    <Box>
      <Typography variant="h6" component="h2" id={id} sx={{ mb: 2 }}>
        {label}
      </Typography>
      <RadioGroup aria-labelledby={id} value={value} onChange={(_, next) => onChange(next)} sx={{ gap: 2 }}>
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio />}
            sx={{
              alignItems: 'flex-start',
              m: 0,
              ...(outlined && {
                px: 2,
                py: 1.5,
                border: 2,
                borderStyle: 'solid',
                borderColor: option.value === value ? 'primary.main' : 'divider',
                borderRadius: 1,
              }),
            }}
            label={
              <Box sx={{ pt: 0.75 }}>
                <Typography variant="subtitle1" component="span" sx={{ display: 'block' }}>
                  {option.title}
                </Typography>
                <Typography variant="body2" component="span" sx={{ display: 'block', color: 'text.secondary' }}>
                  {option.text}
                </Typography>
              </Box>
            }
          />
        ))}
      </RadioGroup>
    </Box>
  );
}

type Props = {
  shell: Shell;
  choice: Choice;
  onChange: (choice: Choice) => void;
  downloadRequested: boolean;
  onDownload: () => void;
  onConfirm: () => void;
};

// Frame 2: the decision. Choose, read what changes, then act: always in that order, always in the wide column.
function DecisionPage({ shell, choice, onChange, downloadRequested, onDownload, onConfirm }: Props) {
  const onBack = shell.onHome;
  const pause = choice.action === 'pause';
  const now = !pause && choice.timing === 'now';

  // The narrow column only reports the choice. It has no buttons.
  const aside = (
    <Box component="section" aria-label="Your choice" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography variant="body2">{pause ? 'Pause starts' : 'Cancellation takes effect'}</Typography>
      <Typography variant="h5" component="p">
        {now ? `Today, ${TODAY}` : RENEWAL}
      </Typography>
      <Typography>{pause ? `No charge until ${resumeDate(choice.months)}.` : `You will not be charged ${PRICE} again.`}</Typography>
    </Box>
  );

  return (
    <AppShell shell={shell} title={pause ? 'Pause plan' : 'Cancel plan'} subtitle="Check what changes before you confirm." aside={aside}
      notes={assumptions(choice)}
      back={
        <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ ml: -0.5 }}>
          Back to subscription
        </Button>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <Options
          id="action-label"
          outlined
          label="What would you like to do?"
          value={choice.action}
          onChange={(value) => onChange({ ...choice, action: value as Choice['action'] })}
          options={[
            { value: 'cancel', title: 'Cancel', text: 'Stop paying and move to the Free plan.' },
            { value: 'pause', title: 'Pause', text: 'A break of up to 3 months. Payments restart by themselves.' },
          ]}
        />

        {pause ? (
          <Box>
            <Typography variant="h6" component="h2" id="pause-length" sx={{ mb: 2 }}>
              How long?
            </Typography>
            <ToggleButtonGroup exclusive fullWidth color="primary" aria-labelledby="pause-length" value={choice.months} onChange={(_, months: Months | null) => months && onChange({ ...choice, months })}>
              {([1, 2, 3] as const).map((months) => (
                <ToggleButton key={months} value={months} sx={{ flex: 1 }}>
                  {monthsLabel(months)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
              Starts {RENEWAL}. {PRICE} a month restarts on {resumeDate(choice.months)}.
            </Typography>
          </Box>
        ) : (
          <Options
            id="timing-label"
            label="When should it end?"
            value={choice.timing}
            onChange={(value) => onChange({ ...choice, timing: value as Choice['timing'] })}
            options={[
              { value: 'end', title: `On ${RENEWAL}`, text: 'End of the period you have paid for. You keep Professional until then.' },
              { value: 'now', title: `Now (${TODAY})`, text: 'Professional stops today. No refund for the days left.' },
            ]}
          />
        )}

        <Divider sx={fullWidth} />

        {/* One table. On a narrow screen it scrolls sideways instead of squeezing. */}
        <Box>
          <Typography variant="h6" component="h2" gutterBottom>
            What changes on {effectiveDate(choice)}
          </Typography>
          <TableContainer tabIndex={0} role="region" aria-label="Your plan now and afterwards, scrollable table">
            <Table aria-label="Your plan now and afterwards" sx={{ minWidth: 520 }}>
              <TableHead>
                <TableRow>
                  <TableCell />
                  <TableCell>Now</TableCell>
                  <TableCell>{pause ? 'While paused' : 'Afterwards'}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {changes(choice).map((row) => (
                  <TableRow key={row.what}>
                    <TableCell component="th" scope="row">
                      {row.what}
                    </TableCell>
                    <TableCell>{row.now}</TableCell>
                    <TableCell sx={{ color: row.worse ? 'secondary.main' : 'text.primary' }}>{row.after}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Divider sx={fullWidth} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h6" component="h2">
            Your {USED} GB won’t fit the {pause ? 'paused' : 'Free'} plan
          </Typography>
          <StorageMeter plan="free" compact />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Nothing is deleted straight away, but you cannot upload or sync new files while you use more than {FREE_LIMIT} GB. To get under the limit, save a copy of your files, then remove at least {OVER} GB.
          </Typography>
          <DownloadFiles requested={downloadRequested} onRequest={onDownload} />
        </Box>

        <Divider sx={fullWidth} />

        {now && (
          <Alert severity="warning">
            Uploading and syncing stop today. Choosing {RENEWAL} keeps them for the time you have paid for.
          </Alert>
        )}

        {/* The one button group of the page, at the end of the flow. */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2 }}>
          <Button color="error" variant="contained" size="large" onClick={onConfirm}>
            {confirmLabel(choice)}
          </Button>
          <Button variant="outlined" size="large" onClick={onBack}>
            Keep Professional
          </Button>
        </Box>
      </Box>
    </AppShell>
  );
}

export default DecisionPage;
