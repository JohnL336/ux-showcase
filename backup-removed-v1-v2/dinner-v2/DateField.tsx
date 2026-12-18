import { useId } from 'react';
import Box from '@mui/material/Box';
import FormLabel from '@mui/material/FormLabel';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// The date of the dinner, with its label on top like every other field.
// The value is a text such as "2026-12-04"; an empty text means no (or an unfinished) date.
function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <Box>
      <FormLabel htmlFor={id} sx={{ display: 'block', mb: 0.75, color: 'text.primary', fontWeight: 600 }}>
        {label}
      </FormLabel>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          value={value ? dayjs(value) : null}
          onChange={(next) => onChange(next && next.isValid() ? next.format('YYYY-MM-DD') : '')}
          format="D MMM YYYY"
          slotProps={{
            textField: { id, fullWidth: true },
          }}
        />
      </LocalizationProvider>
    </Box>
  );
}

export default DateField;
