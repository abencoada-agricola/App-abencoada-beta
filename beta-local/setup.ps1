$ErrorActionPreference = 'Stop'
$repoBeta = Split-Path $PSScriptRoot
# Creates only this literal database; does not read or alter app/ERP production data.
& sqlcmd -S localhost -E -C -d master -b -Q "IF DB_ID(N'APP_ABENCOADA_BETA') IS NULL CREATE DATABASE [APP_ABENCOADA_BETA];"
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível criar o banco beta local.' }
foreach ($migrationBeta in (Get-ChildItem (Join-Path $PSScriptRoot 'migrations') -Filter '*.sql' | Sort-Object Name)) {
    & sqlcmd -S localhost -E -C -d APP_ABENCOADA_BETA -b -f 65001 -i $migrationBeta.FullName
    if ($LASTEXITCODE -ne 0) { throw 'Não foi possível preparar o esquema beta.' }
}
Push-Location $repoBeta
try { & node beta-local/setup.mjs; if ($LASTEXITCODE -ne 0) { throw 'Falha na configuração beta.' } }
finally { Pop-Location }
