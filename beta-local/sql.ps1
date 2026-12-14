$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
# Fixed local target: never accept a server, database or SQL command from HTTP.
while ($lineBeta = [Console]::In.ReadLine()) {
$request = $lineBeta | ConvertFrom-Json
$connection = New-Object System.Data.SqlClient.SqlConnection('Server=localhost;Database=APP_ABENCOADA_BETA;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Application Name=AbencoadaBetaLocal')
try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = $request.sql
    $command.CommandTimeout = 30
    foreach ($property in $request.parameters.PSObject.Properties) {
        $value = $property.Value
        if ($null -eq $value) { $value = [DBNull]::Value }
        [void]$command.Parameters.AddWithValue('@' + $property.Name, $value)
    }
    $reader = $command.ExecuteReader()
    $rows = New-Object System.Collections.Generic.List[object]
    while ($reader.Read()) {
        $row = [ordered]@{}
        for ($i = 0; $i -lt $reader.FieldCount; $i++) {
            $value = $reader.GetValue($i)
            if ($value -is [DBNull]) { $value = $null }
            elseif ($value -is [DateTime]) { $value = $value.ToUniversalTime().ToString('o') }
            elseif ($value -is [DateTimeOffset]) { $value = $value.ToString('o') }
            elseif ($value -is [Guid]) { $value = $value.ToString() }
            elseif ($value -is [Decimal]) { $value = $value.ToString([System.Globalization.CultureInfo]::InvariantCulture) }
            $row[$reader.GetName($i)] = $value
        }
        $rows.Add($row)
    }
    $reader.Close()
    $resultBeta = @{ id = $request.id; rows = @($rows.ToArray()); error = $null }
} catch {
    $resultBeta = @{ id = $request.id; rows = @(); error = $_.Exception.Message }
} finally { $connection.Dispose() }
[Console]::Out.WriteLine(($resultBeta | ConvertTo-Json -Depth 20 -Compress))
[Console]::Out.Flush()
}
