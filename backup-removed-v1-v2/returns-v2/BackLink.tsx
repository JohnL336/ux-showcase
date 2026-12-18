import Button from '@mui/material/Button';

// A ghost button (MUI's "text" variant: no border, no fill) that goes back to the order page without reloading, so the app keeps its memory.
function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <Button color="secondary" variant="text" size="large" onClick={onClick}>
      Back to order
    </Button>
  );
}

export default BackLink;
