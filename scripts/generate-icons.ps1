param(
  [string]$Source = "Green Nepali Cooperative Seal Ward 15.png"
)

# Regenerates the site logo, app icons and favicon from one square PNG source.
# Usage: powershell -ExecutionPolicy Bypass -File .\scripts\generate-icons.ps1

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$sourcePath = if ([System.IO.Path]::IsPathRooted($Source)) { $Source } else { Join-Path $root $Source }

if (-not (Test-Path $sourcePath)) {
  throw "Logo source not found: $sourcePath"
}

$imagesPath = Join-Path $root "public\images"
$appPath = Join-Path $root "app"
New-Item -ItemType Directory -Force -Path $imagesPath | Out-Null

$logoImage = [System.Drawing.Bitmap]::new($sourcePath)

function Resize-Logo {
  param(
    [System.Drawing.Image]$Image,
    [int]$Size,
    [System.Drawing.Color]$Background = [System.Drawing.Color]::Transparent
  )

  $bitmap = [System.Drawing.Bitmap]::new(
    $Size,
    $Size,
    [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
  )
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  try {
    # Blend over the background when one is set; otherwise copy the source
    # pixels verbatim so the transparent logo keeps its alpha channel.
    $graphics.CompositingMode = if ($Background.A -eq 0) {
      [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    } else {
      [System.Drawing.Drawing2D.CompositingMode]::SourceOver
    }
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.Clear($Background)
    $graphics.DrawImage($Image, 0, 0, $Size, $Size)
  } finally {
    $graphics.Dispose()
  }
  return $bitmap
}

function Save-Png {
  param(
    [System.Drawing.Image]$Image,
    [int]$Size,
    [string]$Path,
    [System.Drawing.Color]$Background = [System.Drawing.Color]::Transparent
  )

  $resized = Resize-Logo -Image $Image -Size $Size -Background $Background
  try {
    $resized.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $resized.Dispose()
  }
}

# Site logo (header, footer, structured data)
Save-Png -Image $logoImage -Size 512 -Path (Join-Path $imagesPath "narmada-logo.png")

# Next.js app icons
Save-Png -Image $logoImage -Size 256 -Path (Join-Path $appPath "icon.png")
Save-Png -Image $logoImage -Size 180 -Path (Join-Path $appPath "apple-icon.png") -Background ([System.Drawing.Color]::White)

# Multi-size favicon.ico (16, 32 and 48 px)
$sizes = @(16, 32, 48)
$pngPayloads = [System.Collections.Generic.List[byte[]]]::new()

foreach ($size in $sizes) {
  $resized = Resize-Logo -Image $logoImage -Size $size
  $stream = [System.IO.MemoryStream]::new()
  try {
    $resized.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
    $pngPayloads.Add($stream.ToArray())
  } finally {
    $stream.Dispose()
    $resized.Dispose()
  }
}

$icoPath = Join-Path $appPath "favicon.ico"
$fileStream = [System.IO.File]::Create($icoPath)
$writer = [System.IO.BinaryWriter]::new($fileStream)
try {
  $writer.Write([uint16]0)
  $writer.Write([uint16]1)
  $writer.Write([uint16]$sizes.Count)

  $offset = 6 + (16 * $sizes.Count)
  for ($index = 0; $index -lt $sizes.Count; $index++) {
    $size = $sizes[$index]
    $payload = $pngPayloads[$index]

    $writer.Write([byte]$size)
    $writer.Write([byte]$size)
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]32)
    $writer.Write([uint32]$payload.Length)
    $writer.Write([uint32]$offset)

    $offset += $payload.Length
  }

  foreach ($payload in $pngPayloads) {
    $writer.Write($payload)
  }
} finally {
  $writer.Dispose()
  $fileStream.Dispose()
  $logoImage.Dispose()
}

Write-Output "Generated:"
Write-Output "  public/images/narmada-logo.png"
Write-Output "  app/icon.png"
Write-Output "  app/apple-icon.png"
Write-Output "  app/favicon.ico"
