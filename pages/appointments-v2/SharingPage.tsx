// Frame 3: who may see which record. Everything starts switched off.
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { hasResult, INFO, shareKey, type Appts, type HealthRecord, type Provider, type Stage } from './data';
import { Heading } from './parts';
import { mainPaper } from '../_v2/withV2Rules';

const TABS: { value: Provider; label: string }[] = [
  { value: 'specialist', label: 'Dr. Marsh' },
  { value: 'blood', label: 'Northgate Lab' },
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

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Heading title="Record sharing">You decide per provider and per record. Everything is off until you turn it on.</Heading>

        <Alert severity={neededOn === 2 ? 'success' : 'warning'}>
          {neededOn === 2
            ? 'Dr. Marsh has your permission for both results the consultation needs.'
            : `Dr. Marsh needs the blood result and the ultrasound report. You allow ${neededOn} of 2.`}
          {neededOn < 2 && (
            <Box sx={{ mt: 2 }}>
              <Button color="secondary" variant="outlined" onClick={() => onShare(needed, true)}>
                Share both results
              </Button>
            </Box>
          )}
        </Alert>

        <Box component="section" aria-labelledby="may-title">
          <Tabs value={provider} onChange={(_, value: Provider) => onProvider(value)} variant="scrollable" scrollButtons={false} aria-label="Provider" sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
            {TABS.map((t) => (
              <Tab key={t.value} value={t.value} label={t.label} />
            ))}
          </Tabs>
          <Typography variant="h6" component="h2" id="may-title">
            What {name} may see
          </Typography>
          {records.map((r) => (
            <Box key={r.id}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1.5 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{r.name}</Typography>
                  <Typography variant="caption" component="p">{r.from}</Typography>
                  {r.uploaded && <Chip size="small" color="warning" label="Uploaded by you · not checked" sx={{ mt: 0.5 }} />}
                  {!exists(r) && <Chip size="small" label="Not available yet" sx={{ mt: 0.5 }} />}
                </Box>
                <Typography sx={{ width: 28, fontWeight: 600 }}>{on(r) ? 'On' : 'Off'}</Typography>
                <Switch checked={on(r)} onChange={(e) => onShare([shareKey(provider, r.id)], e.target.checked)} slotProps={{ input: { 'aria-label': `Share ${r.name} with ${name}` } }} />
              </Box>
              <Divider />
            </Box>
          ))}
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            Switching on a record that does not exist yet shares it when it arrives. Sharing lasts until you switch it off. Switching off stops new viewing, but cannot undo what was already read.
          </Typography>
        </Box>

        <Divider />

        {/* One action, at the end. */}
        <Box>
          <Typography sx={{ mb: 2 }}>Have a result from elsewhere? It stays private until you share it. The specialist decides whether it can be used.</Typography>
          <Button color="secondary" variant="outlined" size="large" startIcon={<UploadFileOutlinedIcon />} onClick={onUpload}>
            Upload a result
          </Button>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Box component="section" aria-labelledby="see-title">
            <Typography variant="h6" component="h2" id="see-title" gutterBottom>
              {name} can see now
            </Typography>
            <Typography>{visible.map((r) => r.name).join(', ') || 'Nothing.'}</Typography>
            {waiting.length > 0 && (
              <Typography sx={{ mt: 1 }}>
                <b>Will see when it arrives:</b> {waiting.map((r) => r.name).join(', ')}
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
        </Box>
      </Grid>
    </Grid>
  );
}
