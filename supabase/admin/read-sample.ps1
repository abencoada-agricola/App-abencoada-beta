param([string]$SourceSettings)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
if (-not $SourceSettings) { throw 'Informe o caminho da configuração protegida existente.' }
$settingsBeta = Get-Content -LiteralPath $SourceSettings -Raw | ConvertFrom-Json
if ([string]::IsNullOrWhiteSpace($settingsBeta.server)) { throw 'Servidor da configuração protegida indisponível.' }
$credentialPathBeta = $settingsBeta.credentialPath
if (-not [IO.Path]::IsPathRooted($credentialPathBeta)) { $credentialPathBeta = Join-Path (Split-Path (Split-Path $SourceSettings -Parent) -Parent) $credentialPathBeta }
$credentialBeta = Import-Clixml -LiteralPath $credentialPathBeta
$builderBeta = New-Object System.Data.SqlClient.SqlConnectionStringBuilder
$builderBeta['Data Source'] = $settingsBeta.server
$builderBeta['Initial Catalog'] = 'GMAIS_ABENCOADA'
$builderBeta['User ID'] = $credentialBeta.UserName
$builderBeta['Password'] = $credentialBeta.GetNetworkCredential().Password
$builderBeta['Encrypt'] = $true
$builderBeta['TrustServerCertificate'] = [bool]$settingsBeta.trustServerCertificate
$builderBeta['ApplicationIntent'] = 'ReadOnly'
$builderBeta['Application Name'] = 'APP_ABENCOADA_BETA_READONLY_SAMPLE'
$builderBeta['Connect Timeout'] = 10
$connectionBeta = New-Object System.Data.SqlClient.SqlConnection($builderBeta.ConnectionString)
$builderBeta.Clear(); $credentialBeta = $null
try {
 $connectionBeta.Open()
 $transactionBeta=$connectionBeta.BeginTransaction([System.Data.IsolationLevel]::Serializable)
 $commandBeta=$connectionBeta.CreateCommand(); $commandBeta.Transaction=$transactionBeta; $commandBeta.CommandTimeout=20
 # SELECT only. No stored procedures, temporary tables, writes or ERP routines.
 $commandBeta.CommandText=@'
SELECT ModCod,RTRIM(ModDes) AS ModDes FROM dbo.MODELO WHERE ModCod IN (SELECT TOP(10) ModCod FROM dbo.FROTAS WHERE Empcod=2 ORDER BY FroCod) ORDER BY ModCod FOR JSON PATH,INCLUDE_NULL_VALUES;
SELECT TOP(10) Empcod,FroCod,ModCod,FroFilCod,FroSta,RTRIM(FroTip) AS FroTip FROM dbo.FROTAS WHERE Empcod=2 ORDER BY FroCod FOR JSON PATH,INCLUDE_NULL_VALUES;
SELECT UniCod=RTRIM(UniCod),UniDes=RTRIM(UniDes) FROM dbo.UNIDAD WHERE UniCod IN (SELECT TOP(8) UniCod FROM dbo.MATERI WHERE LTRIM(MatDes) LIKE 'DIESEL%' OR LTRIM(MatDes) LIKE 'OLEO DIESEL%' OR LTRIM(MatDes) LIKE 'GASOLINA%' OR LTRIM(MatDes) LIKE 'ETANOL%' ORDER BY MatCod) ORDER BY UniCod FOR JSON PATH,INCLUDE_NULL_VALUES;
SELECT TOP(8) MatCod,RTRIM(MatDes) AS MatDes,RTRIM(UniCod) AS UniCod,MatSta FROM dbo.MATERI WHERE LTRIM(MatDes) LIKE 'DIESEL%' OR LTRIM(MatDes) LIKE 'OLEO DIESEL%' OR LTRIM(MatDes) LIKE 'GASOLINA%' OR LTRIM(MatDes) LIKE 'ETANOL%' ORDER BY MatCod FOR JSON PATH,INCLUDE_NULL_VALUES;
SELECT TOP(5) Empcod,FilCod,LocCod,RTRIM(LocDes) AS LocDes,LocSta FROM dbo.LOCEST WHERE Empcod=2 AND (LocDes LIKE '%COMBUST%' OR LocDes LIKE '%DIESEL%' OR LocDes LIKE '%POSTO%') ORDER BY FilCod,LocCod FOR JSON PATH,INCLUDE_NULL_VALUES;
SELECT TOP(5) LseCod,RTRIM(LseDes) AS LseDes FROM dbo.LOCSER WHERE LTRIM(LseDes) LIKE 'FRENTE %' ORDER BY LseCod FOR JSON PATH,INCLUDE_NULL_VALUES;
'@
 $readerBeta=$commandBeta.ExecuteReader()
 $namesBeta=@('MODELO','FROTAS','UNIDAD','MATERI','LOCEST','LOCSER');$tablesBeta=@{};$indexBeta=0
 do {
  $partsBeta=New-Object Text.StringBuilder
  while($readerBeta.Read()){[void]$partsBeta.Append($readerBeta.GetString(0))}
  $rowsBeta=New-Object 'System.Collections.Generic.List[object]'
  if($partsBeta.Length -gt 0){
   foreach($rowBeta in (ConvertFrom-Json -InputObject $partsBeta.ToString())){
    $cleanBeta=@{};foreach($propertyBeta in $rowBeta.PSObject.Properties){$cleanBeta[$propertyBeta.Name]=$propertyBeta.Value}
    $rowsBeta.Add($cleanBeta)
   }
  }
  $tablesBeta[$namesBeta[$indexBeta]]=$rowsBeta.ToArray();$indexBeta++
 } while($readerBeta.NextResult())
 $readerBeta.Close(); $transactionBeta.Rollback()
 @{source='GMAIS_ABENCOADA';company=2;capturedAt=[DateTime]::UtcNow.ToString('o');tables=$tablesBeta}|ConvertTo-Json -Depth 8 -Compress
} finally { $connectionBeta.Dispose() }
