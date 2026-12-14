param([switch]$Background)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File beta-local/setup.ps1
if ($LASTEXITCODE -ne 0) { throw 'Falha na preparação do ambiente local.' }
$env:API_V1_URL = 'http://127.0.0.1:4788'
$env:REQUIRE_HTTPS = 'false'
& node scripts/build.mjs
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar o painel beta.' }
& node scripts/build-mobile.mjs
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar a interface mobile beta.' }
if ($Background) {
    $nodeBeta = (Get-Command node).Source
    $processBeta = Start-Process -FilePath $nodeBeta -ArgumentList 'beta-local/server.mjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $PSScriptRoot 'beta-local/server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'beta-local/server-error.log') -PassThru
    $processBeta.Id | Set-Content (Join-Path $PSScriptRoot 'beta-local/server.pid')
    Write-Output 'Beta iniciado. Painel: http://127.0.0.1:4788'
} else { & node beta-local/server.mjs }
