import { useId } from 'react';
import Box from '@mui/material/Box';
import FormLabel from '@mui/material/FormLabel';
import TextField from '@mui/material/TextField';
import type { TextFieldProps } from '@mui/material/TextField';

type Props = Omit<TextFieldProps, 'label' | 'variant'> & { label: string };

// A field with its label on top (not floating on the border). Used for every field in the second versions.
function TopField({ label, id, fullWidth = true, select, slotProps, ...rest }: Props) {
  const generated = useId();
  const fieldId = id ?? generated;
  const labelId = `${fieldId}-label`;
  return (
    <Box>
      <FormLabel id={labelId} htmlFor={fieldId} error={rest.error} sx={{ display: 'block', mb: 0.75, color: 'text.primary', fontWeight: 600 }}>
        {label}
      </FormLabel>
      <TextField
        {...rest}
        id={fieldId}
        select={select}
        fullWidth={fullWidth}
        slotProps={{ ...slotProps, ...(select ? { select: { labelId, ...(slotProps as { select?: object } | undefined)?.select } } : {}) }}
      />
    </Box>
  );
}

export default TopField;
