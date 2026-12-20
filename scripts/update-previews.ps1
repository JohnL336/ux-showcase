# Takes a picture of every prototype for the start page (public\previews).
# The local server must be running. Run from anywhere:
#   powershell -ExecutionPolicy Bypass -File scripts\update-previews.ps1
# Add page names to refresh only those:  ... update-previews.ps1 meeting flight
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Names)

Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root 'public\previews'
$work = Join-Path $env:TEMP 'mui-previews'
New-Item -ItemType Directory -Force $out, $work | Out-Null

$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" }

if (-not $Names) { $Names = Get-ChildItem (Join-Path $root 'pages') -Directory -Name | Where-Object { $_ -notmatch '-v[23]$|^_' } }

# The strong colour that covers the most of a screenshot (white, grey and very pale tints do not count).
function Get-MainColor($image) {
  $tiny = New-Object System.Drawing.Bitmap $image, 160, 110
  $found = @{}
  for ($x = 0; $x -lt $tiny.Width; $x++) {
    for ($y = 5; $y -lt $tiny.Height; $y++) {
      $p = $tiny.GetPixel($x, $y)
      $high = [Math]::Max($p.R, [Math]::Max($p.G, $p.B))
      $low = [Math]::Min($p.R, [Math]::Min($p.G, $p.B))
      if (($high - $low) -lt 20 -or $low -gt 190) { continue }
      $key = "$($p.R -shr 4),$($p.G -shr 4),$($p.B -shr 4)"
      if (-not $found[$key]) { $found[$key] = New-Object System.Collections.ArrayList }
      [void]$found[$key].Add($p)
    }
  }
  $tiny.Dispose()
  $top = $found.Values | Sort-Object Count -Descending | Select-Object -First 1
  if (-not $top) { return [System.Drawing.Color]::Gray }
  return $top[[int]($top.Count / 2)]
}

foreach ($name in $Names) {
  # The picture shows the newest version: V3 when there is one, else V2, else the first.
  $page = if (Test-Path (Join-Path $root "pages\$name-v3\index.html")) { "$name-v3" } elseif (Test-Path (Join-Path $root "pages\$name-v2\index.html")) { "$name-v2" } else { $name }
  $png = Join-Path $work "$name.png"
  Remove-Item $png -ErrorAction Ignore
  $arguments = @(
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    "--user-data-dir=`"$work\profile`"", '--window-size=1280,880', '--virtual-time-budget=8000',
    "--screenshot=`"$png`"", "http://localhost:5173/pages/$page/"
  )
  Start-Process $edge -ArgumentList $arguments -Wait
  if (-not (Test-Path $png)) { Write-Output "FAILED $name"; continue }

  # Cut off the 40px "Back to the task" strip and save a smaller JPEG.
  $source = [System.Drawing.Image]::FromFile($png)
  $small = New-Object System.Drawing.Bitmap 960, 600
  $g = [System.Drawing.Graphics]::FromImage($small)
  $g.InterpolationMode = 'HighQualityBicubic'
  # The same empty space on the left, right and top (10% of the width, 96px); the screenshot runs off the bottom.
  # The space is filled with a light shade of the page's own main colour.
  $main = Get-MainColor $source
  # Pages whose picture is pale like its background get a stronger background colour for more contrast.
  $weight = if ($name -in 'dinner', 'coworking', 'payment', 'learning', 'delivery', 'expenses', 'calendar', 'access', 'budget', 'subscription', 'appointments') { 0.65 } else { 0.35 }
  # The flight page is pale blue all over, so its background starts from its strong button blue.
  if ($name -eq 'flight') { $main = [System.Drawing.Color]::FromArgb(2, 119, 189); $weight = 0.4 }
  $mix = { param($c) [int]($c * $weight + 255 * (1 - $weight)) }.GetNewClosure()
  $g.Clear([System.Drawing.Color]::FromArgb((& $mix $main.R), (& $mix $main.G), (& $mix $main.B)))
  # Cut the strip off first, so none of its dark edge bleeds in while shrinking.
  # Expenses keeps a 15px space for the scrollbar, which would show as a white strip on the right.
  $width, $height = if ($name -eq 'expenses') { 1265, 830 } else { 1280, 840 }
  $crop = $source.Clone((New-Object System.Drawing.Rectangle 0, 40, $width, $height), $source.PixelFormat)
  $edges = New-Object System.Drawing.Imaging.ImageAttributes
  $edges.SetWrapMode('TileFlipXY')
  $g.DrawImage($crop, (New-Object System.Drawing.Rectangle 96, 96, 768, 504), 0, 0, $width, $height, 'Pixel', $edges)
  $crop.Dispose()
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $quality = New-Object System.Drawing.Imaging.EncoderParameters 1
  $quality.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 86L
  $small.Save((Join-Path $out "$name.jpg"), $codec, $quality)
  $g.Dispose(); $small.Dispose(); $source.Dispose()
  Write-Output "ok $name"
}
