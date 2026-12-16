param(
  [string]$ImagesDir = (Join-Path (Get-Location) 'src\client\public\imagens'),
  [long]$JpegQuality = 80
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' } |
  Select-Object -First 1

$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
  [System.Drawing.Imaging.Encoder]::Quality,
  $JpegQuality
)

function Optimize-JpegFile {
  param(
    [System.IO.FileInfo]$File,
    [int]$MaxDim
  )

  $beforeBytes = $File.Length
  $rawBytes = [System.IO.File]::ReadAllBytes($File.FullName)
  $ms = New-Object System.IO.MemoryStream(, $rawBytes)
  $src = [System.Drawing.Image]::FromStream($ms)

  try {
    $origW = $src.Width
    $origH = $src.Height

    if ($origW -gt $MaxDim -or $origH -gt $MaxDim) {
      $scale = [Math]::Min($MaxDim / [double]$origW, $MaxDim / [double]$origH)
      $newW = [Math]::Max(1, [int][Math]::Round($origW * $scale))
      $newH = [Math]::Max(1, [int][Math]::Round($origH * $scale))
    } else {
      $newW = $origW
      $newH = $origH
    }

    $bmp = New-Object System.Drawing.Bitmap($newW, $newH)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      try {
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.DrawImage($src, 0, 0, $newW, $newH)
      } finally {
        $g.Dispose()
      }

      $tmpPath = "$($File.FullName).opt.tmp"
      $bmp.Save($tmpPath, $jpegCodec, $encParams)
    } finally {
      $bmp.Dispose()
    }
  } finally {
    $src.Dispose()
    $ms.Dispose()
  }

  Move-Item -Path $tmpPath -Destination $File.FullName -Force
  $afterBytes = (Get-Item $File.FullName).Length

  [PSCustomObject]@{
    Name      = $File.Name
    BeforeKB  = [Math]::Round($beforeBytes / 1KB, 1)
    AfterKB   = [Math]::Round($afterBytes / 1KB, 1)
    SavedPct  = [Math]::Round((1 - ($afterBytes / [double]$beforeBytes)) * 100, 1)
    Dims      = "${newW}x${newH}"
  }
}

$groups = @(
  @{ Label = 'Itens (item-*.jpg)';        Pattern = 'item-*.jpg';      MaxDim = 320 },
  @{ Label = 'Tour (tour-step-*.jpg)';    Pattern = 'tour-step-*.jpg'; MaxDim = 768 },
  @{ Label = 'Historias (*-story-*.jpg)'; Pattern = '*-story-*.jpg';   MaxDim = 768 }
)

$totalBefore = 0.0
$totalAfter = 0.0
$totalCount = 0

foreach ($grp in $groups) {
  $files = Get-ChildItem -Path $ImagesDir -File -Filter $grp.Pattern | Sort-Object Name
  $grpBefore = 0.0
  $grpAfter = 0.0

  foreach ($f in $files) {
    $res = Optimize-JpegFile -File $f -MaxDim $grp.MaxDim
    $grpBefore += $res.BeforeKB
    $grpAfter += $res.AfterKB
    $totalCount++
  }

  $totalBefore += $grpBefore
  $totalAfter += $grpAfter
  $grpPct = if ($grpBefore -gt 0) { [Math]::Round((1 - ($grpAfter / $grpBefore)) * 100, 1) } else { 0 }

  Write-Host ("{0,-28} | {1,2} arq | {2,7:N1} KB -> {3,6:N1} KB (-{4}%)" -f $grp.Label, $files.Count, $grpBefore, $grpAfter, $grpPct)
}

$totalPct = if ($totalBefore -gt 0) { [Math]::Round((1 - ($totalAfter / $totalBefore)) * 100, 1) } else { 0 }
Write-Host ("-" * 74)
Write-Host ("TOTAL ({0} cards): {1:N2} MB -> {2:N2} MB (-{3}%)" -f $totalCount, ($totalBefore / 1024), ($totalAfter / 1024), $totalPct)
