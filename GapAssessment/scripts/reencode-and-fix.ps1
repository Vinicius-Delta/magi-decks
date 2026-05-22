$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

$excludedDirPatterns = @(
  '\\node_modules(\\|$)',
  '\\dist(\\|$)',
  '\\web-dist-debug(\\|$)',
  '\\.expo(\\|$)',
  '\\.git(\\|$)',
  '\\android\\build(\\|$)',
  '\\ios\\build(\\|$)'
)

$binaryExtensions = @(
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.ico', '.bmp', '.tiff', '.svgz',
  '.ttf', '.otf', '.woff', '.woff2', '.eot',
  '.zip', '.gz', '.tgz', '.bz2', '.7z', '.rar', '.tar',
  '.exe', '.dll', '.so', '.dylib', '.node',
  '.jar', '.aar', '.class', '.keystore', '.bin', '.dat', '.pdf', '.swf', '.metallib', '.air'
)

$targetedFiles = @(
  (Join-Path $repoRoot 'HomeScreen.tmp'),
  (Join-Path $repoRoot 'openspec\changes\add-home-right-swipe-start\specs\deck-assessment\spec.md')
)

$utf8Strict = [System.Text.UTF8Encoding]::new($false, $true)
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$latin1 = [System.Text.Encoding]::GetEncoding(28591)
$cp1252 = [System.Text.Encoding]::GetEncoding(1252)

function Test-IsExcludedPath {
  param([string]$Path)
  foreach ($pattern in $excludedDirPatterns) {
    if ($Path -match $pattern) { return $true }
  }
  return $false
}

function Test-IsLikelyBinaryByContent {
  param([byte[]]$Bytes)
  if ($Bytes.Length -eq 0) { return $false }
  $sampleSize = [Math]::Min($Bytes.Length, 4096)
  for ($i = 0; $i -lt $sampleSize; $i++) {
    if ($Bytes[$i] -eq 0) { return $true }
  }
  return $false
}

function Repair-Mojibake {
  param([string]$Text)

  $c3 = [char]0x00C3
  $c2 = [char]0x00C2
  $e2 = [char]0x00E2

  if ($Text.IndexOf($c3) -lt 0 -and $Text.IndexOf($c2) -lt 0 -and $Text.IndexOf($e2) -lt 0) {
    return $Text
  }

  $roundtripBytes = $cp1252.GetBytes($Text)
  return [System.Text.Encoding]::UTF8.GetString($roundtripBytes)
}

$candidateFiles = Get-ChildItem -Path $repoRoot -Recurse -File | Where-Object {
  $path = $_.FullName
  if (Test-IsExcludedPath -Path $path) { return $false }
  if ($binaryExtensions -contains $_.Extension.ToLowerInvariant()) { return $false }
  return $true
}

$changedFiles = New-Object System.Collections.Generic.List[string]
$reencodedFiles = New-Object System.Collections.Generic.List[string]
$mojibakeFixedFiles = New-Object System.Collections.Generic.List[string]

foreach ($file in $candidateFiles) {
  $path = $file.FullName
  $bytes = [System.IO.File]::ReadAllBytes($path)
  if (Test-IsLikelyBinaryByContent -Bytes $bytes) { continue }

  $content = $null
  $reencoded = $false

  try {
    $content = $utf8Strict.GetString($bytes)
  } catch {
    $content = $latin1.GetString($bytes)
    $reencoded = $true
  }

  $originalContent = $content
  if ($targetedFiles -contains $path) {
    $content = Repair-Mojibake -Text $content
  }

  if ($reencoded -or $content -cne $originalContent) {
    [System.IO.File]::WriteAllText($path, $content, $utf8NoBom)
    $changedFiles.Add($path) | Out-Null
    if ($reencoded) { $reencodedFiles.Add($path) | Out-Null }
    if ($content -cne $originalContent) { $mojibakeFixedFiles.Add($path) | Out-Null }
  }
}

Write-Output "Total candidates: $($candidateFiles.Count)"
Write-Output "Changed files: $($changedFiles.Count)"
Write-Output "Re-encoded files: $($reencodedFiles.Count)"
Write-Output "Mojibake-fixed files: $($mojibakeFixedFiles.Count)"
if ($changedFiles.Count -gt 0) {
  Write-Output 'Changed paths:'
  $changedFiles | Sort-Object -Unique | ForEach-Object { Write-Output $_ }
}
