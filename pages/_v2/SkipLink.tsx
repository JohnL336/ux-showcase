import Button from '@mui/material/Button';

// Rule 32: hidden until a keyboard user tabs to it. It jumps past the menu to the page content.
function SkipLink() {
  return (
    <Button
      variant="contained"
      color="secondary"
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        const main = document.querySelector('main');
        if (!main) return;
        main.tabIndex = -1;
        main.style.outline = 'none';
        main.focus();
      }}
      sx={{ position: 'absolute', left: -9999, zIndex: 'tooltip', '&.Mui-focusVisible': { left: 8, top: 44 } }}
    >
      Skip to content
    </Button>
  );
}

export default SkipLink;
