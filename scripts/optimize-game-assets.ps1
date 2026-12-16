param(
  [string]$ImagesDir = (Join-Path (Get-Location) 'src\client\public\imagens')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' } |
  Select-Object -First 1

function Optimize-JpegFile {
  param(
    [System.IO.FileInfo]$File,
    [int]$MaxDim,
    [long]$Quality
  )

  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality,
    $Quality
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
    BeforeKB = [Math]::Round($beforeBytes / 1KB, 1)
    AfterKB  = [Math]::Round($afterBytes / 1KB, 1)
  }
}

$allJpgs = Get-ChildItem -Path $ImagesDir -File -Filter *.jpg | Where-Object {
  $_.Name -notlike 'item-*' -and $_.Name -notlike 'tour-step-*' -and $_.Name -notlike '*-story-*'
}

$backdrops = @()
$houses = @()
$sprites = @()

foreach ($f in $allJpgs) {
  if ($f.Name -like '*-backdrop.jpg' -or $f.Name -like 'boss-*.jpg' -or $f.Name -eq 'bar-mazola-interior.jpg') {
    $backdrops += $f
  } elseif ($f.Name -like 'house-*.jpg' -or $f.Name -eq 'portaria.jpg' -or $f.Name -eq 'bar-mazola-facade.jpg') {
    $houses += $f
  } else {
    $sprites += $f
  }
}

$groups = @(
  @{ Label = 'Backdrops/Cenarios (1280px Q84)'; Files = $backdrops; MaxDim = 1280; Quality = 84L },
  @{ Label = 'Casas/Fachadas (640px Q85)';      Files = $houses;    MaxDim = 640;  Quality = 85L },
  @{ Label = 'Sprites/Personagens (512px Q86)'; Files = $sprites;   MaxDim = 512;  Quality = 86L }
)

$totalBefore = 0.0
$totalAfter = 0.0
$totalCount = 0

foreach ($grp in $groups) {
  $grpBefore = 0.0
  $grpAfter = 0.0
  foreach ($f in $grp.Files) {
    $res = Optimize-JpegFile -File $f -MaxDim $grp.MaxDim -Quality $grp.Quality
    $grpBefore += $res.BeforeKB
    $grpAfter += $res.AfterKB
    $totalCount++
  }
  $totalBefore += $grpBefore
  $totalAfter += $grpAfter
  $grpPct = if ($grpBefore -gt 0) { [Math]::Round((1 - ($grpAfter / $grpBefore)) * 100, 1) } else { 0 }
  Write-Host ("{0,-32} | {1,2} arq | {2,7:N1} KB -> {3,6:N1} KB (-{4}%)" -f $grp.Label, $grp.Files.Count, $grpBefore, $grpAfter, $grpPct)
}

$totalPct = if ($totalBefore -gt 0) { [Math]::Round((1 - ($totalAfter / $totalBefore)) * 100, 1) } else { 0 }
Write-Host ("-" * 78)
Write-Host ("TOTAL ({0} imagens): {1:N2} MB -> {2:N2} MB (-{3}%)" -f $totalCount, ($totalBefore / 1024), ($totalAfter / 1024), $totalPct)
