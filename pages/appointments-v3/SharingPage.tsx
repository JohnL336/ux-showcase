// Frame 3: who may see which record. Everything starts switched off.
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { hasResult, INFO, shareKey, type Appts, type HealthRecord, type Provider, type Stage } from './data';
import { Heading } from './parts';
import TwoColumns from './TwoColumns';

const TABS: { value: Provider; label: string }[] = [
  { value: 'specialist', label: 'Dr. Marsh' },
  { value: 'blood', label: 'Northgate' },
  { value: 'ultrasound', label: 'Riverside' },
];

type Props = {
  records: HealthRecord[];
  shared: string[];
  provider: Provider;
  appts: Appts;
  stage: Stage;
  onProvider: (p: Provider) => void;
  onShare: (keys: string[], on: boolean) => void;
  onUpload: () => void;
};

export default function SharingPage({ records, shared, provider, appts, stage, onProvider, onShare, onUpload }: Props) {
  const exists = (r: HealthRecord) => r.uploaded || !r.kind || hasResult(r.kind, appts, stage);
  const on = (r: HealthRecord) => shared.includes(shareKey(provider, r.id));
  const needed = [shareKey('specialist', 'blood'), shareKey('specialist', 'ultrasound')];
  const neededOn = needed.filter((k) => shared.includes(k)).length;
  const visible = records.filter((r) => on(r) && exists(r));
  const waiting = records.filter((r) => on(r) && !exists(r));
  const hidden = records.filter((r) => !on(r));
  const name = INFO[provider].provider;

  const side = (
    <>
      <Box component="section" aria-labelledby="see-title">
        <Typography variant="h6" component="h2" id="see-title" gutterBottom>
          {name} can see now
        </Typography>
        <Typography>{visible.map((r) => r.name).join(', ') || 'Nothing.'}</Typography>
        {waiting.length > 0 && (
          <Typography sx={{ mt: 1 }}>
            <b>When it arrives:</b> {waiting.map((r) => r.name).join(', ')}
          </Typography>
        )}
      </Box>
      <Divider />
      <Box component="section" aria-labelledby="hide-title">
        <Typography variant="h6" component="h2" id="hide-title" gutterBottom>
          Cannot see
        </Typography>
        <Typography>{hidden.map((r) => r.name).join(', ') || 'Nothing is hidden.'}</Typography>
      </Box>
    </>
  );

  return (
    <TwoColumns side={side}>
      <Heading title="Your records">Nothing is shared until you turn it on.</Heading>

      <Alert severity={neededOn === 2 ? 'success' : 'warning'} sx={{ alignSelf: 'stretch', '& .MuiAlert-message': { flex: 1 } }}>
        {neededOn === 2 ? 'Dr. Marsh may see both results needed for the consultation.' : `Dr. Marsh needs both examination results. You allow ${neededOn} of 2.`}
        {neededOn < 2 && (
          <Box sx={{ mt: 2 }}>
            <Button variant="contained" onClick={() => onShare(needed, true)}>
              Share both results
            </Button>
          </Box>
        )}
      </Alert>

      <Block title="Who can see what">
        <ToggleButtonGroup exclusive fullWidth color="primary" value={provider} onChange={(_, value: Provider | null) => value && onProvider(value)} aria-label="Provider">
          {TABS.map((t) => (
            <ToggleButton key={t.value} value={t.value}>
              {t.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Box>
          {records.map((r) => (
            <Box key={r.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" component="p">{r.name}</Typography>
                <Typography variant="caption" component="p">{r.from}</Typography>
                {r.uploaded && <Chip size="small" color="warning" label="Uploaded by you · not checked" sx={{ mt: 0.5 }} />}
                {!exists(r) && <Chip size="small" variant="outlined" label="Not available yet" sx={{ mt: 0.5 }} />}
              </Box>
              <Typography variant="body2" sx={{ width: 28 }}>{on(r) ? 'On' : 'Off'}</Typography>
              <Switch checked={on(r)} onChange={(e) => onShare([shareKey(provider, r.id)], e.target.checked)} slotProps={{ input: { 'aria-label': `Share ${r.name} with ${name}` } }} />
            </Box>
          ))}
        </Box>
        <Typography variant="caption">
          Switching off stops new viewing, but cannot undo what was already read.
        </Typography>
      </Block>

      <Block title="A result from elsewhere?" meta="It stays private until you share it">
        <Button color="secondary" variant="outlined" size="large" fullWidth startIcon={<UploadFileOutlinedIcon />} onClick={onUpload}>
          Upload a result
        </Button>
      </Block>
    </TwoColumns>
  );
}
