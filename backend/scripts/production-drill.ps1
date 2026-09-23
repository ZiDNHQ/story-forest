param(
  [string]$ApiBaseUrl = $env:DRILL_API_BASE_URL,
  [string]$DatabaseUrl = $env:ISOLATED_DATABASE_URL,
  [string]$BackupFile = $env:DRILL_BACKUP_FILE,
  [string]$AuthToken = $env:DRILL_AUTH_TOKEN,
  [string]$AlertWebhook = $env:BACKUP_ALERT_WEBHOOK
)

$ErrorActionPreference = "Stop"
$started = Get-Date
$results = @()

function Add-Result([string]$Name, [string]$Status, [double]$Seconds, [string]$Detail) {
  $script:results += [pscustomobject]@{ Check = $Name; Status = $Status; Seconds = [Math]::Round($Seconds, 2); Detail = $Detail }
}

function Invoke-Check([string]$Name, [scriptblock]$Action) {
  $checkStarted = Get-Date
  try {
    $detail = & $Action
    Add-Result $Name "PASS" ((Get-Date) - $checkStarted).TotalSeconds ([string]$detail)
  } catch {
    Add-Result $Name "FAIL" ((Get-Date) - $checkStarted).TotalSeconds $_.Exception.Message
  }
}

if (-not $ApiBaseUrl) { throw "DRILL_API_BASE_URL is required" }
if (-not $DatabaseUrl) { throw "ISOLATED_DATABASE_URL is required" }
if (-not $BackupFile) { throw "DRILL_BACKUP_FILE is required" }
if (-not (Test-Path $BackupFile)) { throw "DRILL_BACKUP_FILE not found: $BackupFile" }

Invoke-Check "API health" {
  $health = Invoke-RestMethod -Uri "$ApiBaseUrl/api/health" -Method Get
  if (-not $health.ok) { throw "Health endpoint did not return ok=true" }
  "ok"
}

if ($AuthToken) {
  Invoke-Check "Object storage upload" {
    $body = @{ dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="; type = "cover" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$ApiBaseUrl/api/assets" -Method Post -Headers @{ Authorization = "Bearer $AuthToken" } -ContentType "application/json" -Body $body
    if (-not $response.url) { throw "Upload response did not contain url" }
    $response.url
  }
} else {
  Add-Result "Object storage upload" "SKIP" 0 "Set DRILL_AUTH_TOKEN to run an authenticated upload check"
}

Invoke-Check "Isolated database restore" {
  $env:CONFIRM_RESTORE = "YES"
  $restoreOutput = & powershell -ExecutionPolicy Bypass -File "$PSScriptRoot/restore-db-verify.ps1" -BackupFile $BackupFile -DatabaseUrl $DatabaseUrl 2>&1
  if ($LASTEXITCODE -ne 0) { throw ($restoreOutput -join "`n") }
  ($restoreOutput -join " ")
}

if ($AlertWebhook) {
  Invoke-Check "Alert webhook" {
    Invoke-RestMethod -Uri $AlertWebhook -Method Post -ContentType "application/json" -Body (@{ text = "story-forest production drill completed" } | ConvertTo-Json) | Out-Null
    "sent"
  }
} else {
  Add-Result "Alert webhook" "SKIP" 0 "Set BACKUP_ALERT_WEBHOOK to run the alert delivery check"
}

$results | Format-Table -AutoSize
if ($results.Status -contains "FAIL") {
  throw "Production drill failed"
}
Write-Host "Production drill completed in $([Math]::Round(((Get-Date) - $started).TotalSeconds, 2))s"
