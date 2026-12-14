param([switch]$Online)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if ($Online) {
    $projectBeta = Get-Content supabase/project.json -Raw | ConvertFrom-Json
    if ($projectBeta.ref -ne 'fshzxkgikiheluorcubr') { throw 'Projeto beta inesperado.' }
    $env:API_V1_URL = $projectBeta.url + '/functions/v1/abencoada-beta-api'
    $env:REQUIRE_HTTPS = 'true'
} else {
    $env:API_V1_URL = 'http://127.0.0.1:4788'
    $env:REQUIRE_HTTPS = 'false'
}
$versionBeta = Get-Content app-version.json -Raw | ConvertFrom-Json
$env:APP_BUILD_NUMBER = [string]$versionBeta.buildNumber
& node scripts/build-mobile.mjs
if ($LASTEXITCODE -ne 0) { throw 'Falha no build mobile.' }
& node node_modules/@capacitor/cli/bin/capacitor sync android
if ($LASTEXITCODE -ne 0) { throw 'Falha ao sincronizar Android.' }
if (-not $env:JAVA_HOME) { $env:JAVA_HOME = Join-Path $env:USERPROFILE '.jdks\jdk-21.0.6+7' }
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
Push-Location android
try {
    & ./gradlew.bat testDebugUnitTest assembleDebug "-PappVersionCode=$($versionBeta.versionCode)" "-PappVersionName=$($versionBeta.version)"
    if ($LASTEXITCODE -ne 0) { throw 'Falha na compilação Android beta.' }
} finally { Pop-Location }
New-Item -ItemType Directory -Force output/beta | Out-Null
Copy-Item android/app/build/outputs/apk/debug/app-debug.apk output/beta/abencoada-beta.apk
Write-Output 'APK beta: output/beta/abencoada-beta.apk'
if ($Online) { Write-Output 'API HTTPS exclusiva do Supabase beta.' } else { Write-Output 'Com o celular conectado por USB: adb reverse tcp:4788 tcp:4788' }
