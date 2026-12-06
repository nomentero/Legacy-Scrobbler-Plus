$ErrorActionPreference = 'Stop'

Write-Host 'Legacy Scrobbler Plus 1.0 - Windows x64 build' -ForegroundColor Cyan

$node = Get-Command node -ErrorAction SilentlyContinue
$npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $node -or -not $npm) {
  throw 'Node.js and npm are required. Install Node.js 22.13 or newer, then reopen PowerShell.'
}

$nodeVersion = (& node --version).Trim().TrimStart('v')
$parsedVersion = [version]$nodeVersion
if ($parsedVersion -lt [version]'22.13.0') {
  throw "Node.js 22.13.0 or newer is required. Detected: $nodeVersion"
}

Push-Location $PSScriptRoot
try {
  Write-Host 'Installing locked dependencies...' -ForegroundColor Yellow
  & npm ci
  if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }

  Write-Host 'Running automated tests...' -ForegroundColor Yellow
  & npm test
  if ($LASTEXITCODE -ne 0) { throw 'Automated tests failed.' }

  Write-Host 'Running lint...' -ForegroundColor Yellow
  & npm run lint
  if ($LASTEXITCODE -ne 0) { throw 'Lint failed.' }

  Write-Host 'Building Windows x64 installer...' -ForegroundColor Yellow
  & npm run make -- --arch=x64 --platform=win32
  if ($LASTEXITCODE -ne 0) { throw 'Windows x64 build failed.' }

  Write-Host 'Build completed. Check the out\make folder for the installer.' -ForegroundColor Green
}
finally {
  Pop-Location
}
