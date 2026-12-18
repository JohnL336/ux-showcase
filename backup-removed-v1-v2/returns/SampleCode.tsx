import SvgIcon from '@mui/material/SvgIcon';

// A repeating pattern copied from the design. It holds no information and cannot be scanned.
const size = 21;
const squares = Array.from({ length: size * size }, (_, i) => {
  const x = i % size;
  const row = Math.floor(i / size) % 5;
  if (row === 0 || row === 1) return x % 5 === 0 || x % 5 === 3;
  if (row === 2 || row === 4) return x % 5 === 1 || x % 5 === 2;
  return false;
});

// The squares take the colour of the surrounding text.
function SampleCode() {
  return (
    <SvgIcon
      viewBox="0 0 220 220"
      titleAccess="Sample placeholder, not a real code"
      sx={{ width: 220, height: 220, maxWidth: '100%', mb: '7px' }}
    >
      {squares.map((filled, i) =>
        filled ? (
          <rect key={i} x={((i % size) * 220) / size} y={(Math.floor(i / size) * 220) / size} width={220 / size} height={220 / size} />
        ) : null,
      )}
      <rect x="44" y="91" width="132" height="42" fill="#222222" />
      <text
        x="110"
        y="119"
        textAnchor="middle"
        fontFamily="'Archivo Variable', sans-serif"
        fontSize="20"
        fontWeight="900"
        fill="#e3ed5f"
        style={{ fontStretch: '125%' }}
      >
        SAMPLE
      </text>
    </SvgIcon>
  );
}

export default SampleCode;
