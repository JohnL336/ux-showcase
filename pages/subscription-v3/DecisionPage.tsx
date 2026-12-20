import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import reveal from '../_v2/reveal';
import Block from './Block';
import { FREE_LIMIT, OVER, PRICE, RENEWAL, TODAY, USED, changes, confirmLabel, effectiveDate, monthsLabel, resumeDate } from './data';
import type { Action, Choice, Months } from './data';
import { DownloadFiles } from './parts';
import StorageMeter from './StorageMeter';
import TwoColumns from './TwoColumns';

const OPTIONS: { value: Action; title: string; text: string }[] = [
  { value: 'cancel', title: 'Cancel', text: 'Stop paying and move to the Free plan.' },
  { value: 'pause', title: 'Pause', text: 'A break of up to 3 months. Payments restart by themselves.' },
];

type Props = {
  choice: Choice;
  onChange: (choice: Choice) => void;
  downloadRequested: boolean;
  onDownload: () => void;
  onConfirm: () => void;
  onBack: () => void;
};

// Frame 2: choose, read what changes, then act. Both choices look the same, so neither is pushed.
function DecisionPage({ choice, onChange, downloadRequested, onDownload, onConfirm, onBack }: Props) {
  const pause = choice.action === 'pause';
  const now = !pause && choice.timing === 'now';

  const side = (
    <>
      <Typography variant="overline" component="h2">
        {pause ? 'Pause starts' : 'Cancellation takes effect'}
      </Typography>
      <Typography variant="h4" component="p" sx={{ color: 'primary.main' }}>
        {now ? `Today, ${TODAY}` : RENEWAL}
      </Typography>
      <Typography variant="body2">{pause ? `No charge until ${resumeDate(choice.months)}.` : `You will not be charged ${PRICE} again.`}</Typography>
    </>
  );

  return (
    <TwoColumns side={side}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Pause or cancel
        </Typography>
        <Typography>Nothing changes until you press the button at the end.</Typography>
      </Box>

      <Box role="radiogroup" aria-label="What would you like to do?" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
        {OPTIONS.map((option) => {
          const on = choice.action === option.value;
          return (
            <ButtonBase
              key={option.value}
              role="radio"
              aria-checked={on}
              onClick={() => {
                onChange({ ...choice, action: option.value });
                reveal('details');
              }}
              sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, textAlign: 'left', p: 2, borderRadius: 2, border: 2, borderColor: on ? 'primary.main' : 'divider', bgcolor: on ? '#e0f7fa' : 'background.paper', '&:hover': { borderColor: 'primary.main' }, '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 } }}
            >
              {on ? <RadioButtonCheckedIcon color="primary" /> : <RadioButtonUncheckedIcon color="primary" />}
              <Box component="span">
                <Typography variant="h6" component="span" sx={{ display: 'block' }}>
                  {option.title}
                </Typography>
                <Typography variant="body2" component="span" sx={{ display: 'block' }}>
                  {option.text}
                </Typography>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>

      <Block id="details" title={pause ? 'How long?' : 'When should it end?'} meta={pause ? `Starts ${RENEWAL}` : now ? `Today, ${TODAY}` : `On ${RENEWAL}, the end of what you paid for`}>
        {pause ? (
          <>
            <ToggleButtonGroup exclusive fullWidth color="primary" aria-label="Length of the pause" value={choice.months} onChange={(_, months: Months | null) => months && onChange({ ...choice, months })}>
              {([1, 2, 3] as const).map((months) => (
                <ToggleButton key={months} value={months} sx={{ flex: 1 }}>
                  {monthsLabel(months)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Typography variant="body2">
              {PRICE} a month restarts on {resumeDate(choice.months)}.
            </Typography>
          </>
        ) : (
          <>
            <FormControlLabel control={<Switch checked={now} onChange={(e) => onChange({ ...choice, timing: e.target.checked ? 'now' : 'end' })} />} label={`End today instead of ${RENEWAL}`} />
            {now ? (
              <Alert severity="warning">No refund for the days left. Uploading and syncing stop today.</Alert>
            ) : (
              <Typography variant="body2">You keep Professional until {RENEWAL}.</Typography>
            )}
          </>
        )}
      </Block>

      <Block title={`What changes on ${effectiveDate(choice)}`}>
        {changes(choice).map((row) => (
          <Box key={row.what} sx={{ display: 'flex', gap: 1.5 }}>
            {row.worse ? <WarningAmberIcon color="warning" aria-label="You lose this" titleAccess="You lose this" /> : <CheckCircleOutlinedIcon color="success" titleAccess="No loss" />}
            <Box>
              <Typography variant="subtitle2" component="p">
                {row.what}
              </Typography>
              <Typography variant="body2">
                {row.now} → <strong>{row.after}</strong>
              </Typography>
            </Box>
          </Box>
        ))}
      </Block>

      <Block title={`Your files won’t fit the ${pause ? 'paused' : 'Free'} plan`} meta={`${USED} GB stored, ${FREE_LIMIT} GB allowed`}>
        <StorageMeter plan="free" compact />
        <Typography variant="body2">
          Nothing is deleted straight away, but you cannot upload or sync new files while you use more than {FREE_LIMIT} GB. To get under the limit, save a copy, then remove at least {OVER} GB.
        </Typography>
        <DownloadFiles requested={downloadRequested} onRequest={onDownload} />
      </Block>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Button color="error" variant="contained" size="large" fullWidth onClick={onConfirm}>
          {confirmLabel(choice)}
        </Button>
        <Button fullWidth onClick={onBack}>
          Keep Professional
        </Button>
      </Box>
    </TwoColumns>
  );
}

export default DecisionPage;
