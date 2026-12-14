param([string]$Serial)
$ErrorActionPreference = 'Stop'
$sdkBeta = $env:ANDROID_HOME
if (-not $sdkBeta) { $sdkBeta = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$adbBeta = Join-Path $sdkBeta 'platform-tools\adb.exe'
if (-not (Test-Path -LiteralPath $adbBeta)) { throw 'ADB não encontrado. Configure ANDROID_HOME com o caminho do Android SDK.' }
$healthBeta = Invoke-RestMethod -Uri 'http://127.0.0.1:4788/health' -TimeoutSec 5
if ($healthBeta.environment -ne 'beta-local' -or $healthBeta.database -ne 'APP_ABENCOADA_BETA') { throw 'API local beta não confirmada. Execute Iniciar-Beta.ps1 antes de conectar.' }
$devicesBeta = @(& $adbBeta devices | Select-Object -Skip 1 | Where-Object { $_ -match '^\S+\s+device\s*$' } | ForEach-Object { ($_ -split '\s+')[0] })
if (-not $Serial) {
    if ($devicesBeta.Count -ne 1) { throw 'Conecte um celular e autorize a depuração USB. Se houver mais de um aparelho, informe -Serial.' }
    $Serial = $devicesBeta[0]
}
if ($Serial -notin $devicesBeta) { throw 'Aparelho não conectado ou depuração USB ainda não autorizada.' }
& $adbBeta -s $Serial reverse tcp:4788 tcp:4788
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível configurar a conexão USB com a API beta.' }
Write-Output 'Conexão USB com a API beta configurada. Abra Abençoada Beta no celular.'
Write-Output 'Repita este comando depois de reconectar ou reiniciar o celular.'
