param(
  [Parameter(Position = 0)][double]$Dpi,
  [Parameter(Position = 1)][double]$YX,
  [Parameter(Position = 2)][double]$Left,
  [Parameter(Position = 3)][double]$Up,
  [Parameter(Position = 4)][double]$Rotation,
  [double[]]$From = @(1000, 1, 1, 1, 0),
  [string]$Run = '',
  [switch]$Back,
  [switch]$NoStartup,
  [switch]$Undo
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$url = 'https://github.com/RawAccelOfficial/rawaccel/releases/download/v1.7.1/RawAccel_v1.7.1.zip'
$hash = '770fe3ae0919ca3c4d412f58c985eb27f5434decad809f7e8206de4e8852eec4'
$base = Join-Path $env:LOCALAPPDATA 'Octant'
$own = Join-Path $base 'RawAccel'
$memory = Join-Path $base 'applied.json'
$startup = [Environment]::GetFolderPath('Startup')
$link = Join-Path $startup 'Octant Raw Accel.lnk'
$keys = 'Output DPI', 'Y/X output DPI ratio (vertical sens multiplier)', 'L/R output DPI ratio (left sens multiplier)', 'U/D output DPI ratio (up sens multiplier)', 'Degrees of rotation'
$slack = 0.6, 0.006, 0.006, 0.006, 0.06

function Say($text, $color) { Write-Host $text -ForegroundColor $color }

function Test-Driver {
  (Test-Path (Join-Path $env:windir 'System32/drivers/rawaccel.sys')) -or [bool](Get-CimInstance Win32_SystemDriver -Filter "Name='rawaccel'" -ErrorAction SilentlyContinue)
}

function Test-Same($a, $b) {
  foreach ($i in 0..4) { if ([math]::Abs($a[$i] - $b[$i]) -gt $slack[$i]) { return $false } }
  $true
}

function Find-Folder {
  $here = (Get-Location).Path
  if (Test-Path (Join-Path $here 'writer.exe')) { return $here }
  $app = Get-Process rawaccel -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($app -and $app.Path) { return Split-Path $app.Path }
  $shell = New-Object -ComObject WScript.Shell
  $links = @($link) + @(Get-ChildItem $startup -Filter *.lnk -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
  foreach ($x in $links) {
    if (Test-Path $x) {
      $target = $shell.CreateShortcut($x).TargetPath
      if ($target -like '*writer.exe' -and (Test-Path $target)) { return Split-Path $target }
    }
  }
  if (Test-Path (Join-Path $own 'writer.exe')) { return $own }
}

function Get-RawAccel {
  Say 'Downloading Raw Accel 1.7.1 from its GitHub page...' Cyan
  $zip = Join-Path $env:TEMP 'octant-rawaccel.zip'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072
  Invoke-WebRequest $url -OutFile $zip -UseBasicParsing
  $found = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([IO.File]::ReadAllBytes($zip))).Replace('-', '')
  if ($found -ne $hash) {
    Remove-Item $zip
    throw 'the Raw Accel download was not the expected file, so it was deleted. Nothing was installed.'
  }
  if (Test-Path $own) { Rename-Item $own ('RawAccel-old-{0:yyyyMMdd-HHmmss}' -f (Get-Date)) }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory($zip, $base)
  Remove-Item $zip
}

function Read-Driver {
  try {
    [void][Reflection.Assembly]::LoadFrom((Join-Path $own 'wrapper.dll'))
    $active = [DriverConfig]::GetActive()
    if (!$active.profiles.Count) { $active = [DriverConfig]::GetDefault() }
    [IO.File]::WriteAllText((Join-Path $own 'settings.json'), $active.ToJSON())
  } catch {
    $e = $_.Exception
    while ($e.InnerException) { $e = $e.InnerException }
    throw "Raw Accel is not ready ($($e.Message)). If you just installed it, restart your PC and paste this again."
  }
}

function Save-Copy { Copy-Item settings.json ('settings.{0:yyyyMMdd-HHmmss}.json' -f (Get-Date)) }

function Send-Settings {
  $p = Start-Process (Join-Path (Get-Location).Path 'writer.exe') 'settings.json' -WorkingDirectory (Get-Location).Path -PassThru -Wait
  if ($p.ExitCode) { throw 'Raw Accel did not take the values. If you just installed it, restart your PC and paste this again.' }
}

function Undo-Octant($folder) {
  if (Test-Path $link) { Remove-Item $link }
  if (Test-Path $memory) { Remove-Item $memory }
  if (!$folder) { Say 'Nothing to undo.' Yellow; return }
  Set-Location $folder
  if (Test-Path settings.backup.json) {
    if (Test-Path settings.json) { Save-Copy }
    Copy-Item settings.backup.json settings.json -Force
    Send-Settings
    Remove-Item settings.backup.json
  }
  Say 'Octant undone.' Green
}

function Set-Octant($folder) {
  $new = $Dpi, $YX, $Left, $Up, $Rotation
  if ($new[0] -lt 100 -or @($new[1..3] | Where-Object { $_ -lt 0.3 -or $_ -gt 3 }).Count) { throw 'the values in the command are incomplete. Copy it from Octant again.' }
  if (!$folder) {
    if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { throw 'this PC has an ARM processor, and this version of Raw Accel does not run on it.' }
    Get-RawAccel
    $folder = $own
  }
  Set-Location $folder
  if (!(Test-Driver)) {
    Say 'Installing Raw Accel. Click Yes when Windows asks, then press any key in the window that opens.' Cyan
    Start-Process (Join-Path $folder 'installer.exe') -WorkingDirectory $folder -Wait
    if (Test-Driver) { Say 'Raw Accel is installed. Restart your PC, then paste the same command again to apply your values.' Green }
    else { Say 'Raw Accel was not installed. Paste this again to retry.' Red }
    return
  }
  if ($folder -eq $own) { Read-Driver }
  if (!(Test-Path settings.json)) { throw 'there is no settings.json in this Raw Accel folder. Open PowerShell from the Start menu and paste this there.' }
  $config = Get-Content settings.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $first = $config.profiles[0]
  if ($null -eq $first.'Output DPI') { throw 'Octant needs Raw Accel 1.7 or newer. Nothing was changed.' }
  $known = @($From, $new)
  if (Test-Path $memory) {
    $last = Get-Content $memory -Raw | ConvertFrom-Json
    if ($Back -or ($Run -and $last.run -eq $Run)) { $known += , @($last.values) }
  }
  $ours = @()
  $skipped = @()
  foreach ($p in $config.profiles) {
    $now = @($keys | ForEach-Object { $p.$_ })
    $match = $false
    foreach ($k in $known) { if (Test-Same $now $k) { $match = $true } }
    if ($match) { $ours += $p } else { $skipped += $p }
  }
  if ($ours -notcontains $first) {
    $now = @($keys | ForEach-Object { $first.$_ })
    Say ('Raw Accel already has other values: Output DPI {0}, Y/X {1}, L/R {2}, U/D {3}, rotation {4}. Nothing was changed. On the first page of Octant, tick I already use Raw Accel, enter these numbers and run the test again.' -f $now) Red
    return
  }
  if (!(Test-Path settings.backup.json)) { Copy-Item settings.json settings.backup.json }
  Save-Copy
  foreach ($p in $ours) { foreach ($i in 0..4) { $p.($keys[$i]) = $new[$i] } }
  $config | ConvertTo-Json -Depth 32 | Set-Content settings.json -Encoding UTF8
  Send-Settings
  [void](New-Item $base -ItemType Directory -Force)
  @{ run = $Run; values = $new } | ConvertTo-Json | Set-Content $memory -Encoding UTF8
  if (!$NoStartup) {
    $s = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
    $s.TargetPath = Join-Path $folder 'writer.exe'
    $s.Arguments = 'settings.json'
    $s.WorkingDirectory = $folder
    $s.WindowStyle = 7
    $s.Save()
  }
  Say 'Octant values applied.' Green
  if ($skipped) { Say ('Profiles left alone because they have other values: ' + (@($skipped | ForEach-Object { $_.name }) -join ', ')) Yellow }
}

if ($PSEdition -eq 'Core' -or [IntPtr]::Size -eq 4) {
  Say 'Open the normal Windows PowerShell and paste this there. Press the Windows key, type powershell and press Enter.' Yellow
  return
}

$start = Get-Location
try {
  $folder = Find-Folder
  if ($Undo) { Undo-Octant $folder } else { Set-Octant $folder }
} catch {
  Say ('That did not work: ' + $_.Exception.Message) Red
} finally {
  Set-Location $start
}
