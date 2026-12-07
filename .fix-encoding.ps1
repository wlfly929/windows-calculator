$ErrorActionPreference = 'Stop'
$files = @(
  'D:\windows-calculator\src\App.vue',
  'D:\windows-calculator\src\components\CalcTitlebar.vue',
  'D:\windows-calculator\src\components\CalcDisplay.vue',
  'D:\windows-calculator\src\components\CalcMemoryRow.vue',
  'D:\windows-calculator\src\components\CalcKeypad.vue'
)
$latin = [System.Text.Encoding]::GetEncoding(28591)
$utf8Strict = New-Object System.Text.UTF8Encoding($false, $true)
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
foreach ($f in $files) {
  if (-not (Test-Path $f)) { Write-Output "MISSING $f"; continue }
  try {
    $text = [System.IO.File]::ReadAllText($f, $utf8Strict)
    $hasWide = $false
    foreach ($ch in $text.ToCharArray()) { if ([int]$ch -gt 255) { $hasWide = $true; break } }
    if ($hasWide) { Write-Output "SKIP $f"; continue }
    $fixed = $utf8Strict.GetString($latin.GetBytes($text))
    if ($fixed -ceq $text) { Write-Output "SAME $f"; continue }
    [System.IO.File]::WriteAllText($f, $fixed, $utf8NoBom)
    Write-Output "FIXED $f"
  } catch {
    Write-Output "ERR $f : $($_.Exception.Message)"
  }
}
