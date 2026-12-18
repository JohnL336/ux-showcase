import Link from '@mui/material/Link';

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <Link
      href="/"
      onClick={(event) => {
        // Change page without reloading, so the app keeps its memory.
        event.preventDefault();
        onClick();
      }}
      sx={{ textDecorationColor: 'inherit' }}
    >
      ← Back to order
    </Link>
  );
}

export default BackLink;
