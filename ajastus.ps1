# Asetukset
$scriptPath       = Join-Path $PSScriptRoot "run_spec_workflow.ps1"
$repoLkm          = 5
$intervalTunnit   = 4
$intervalSekunnit = $intervalTunnit * 60 * 60

Write-Host "Ajastin kaynnistetty. $repoLkm repoa, $intervalTunnit tunnin vali." -ForegroundColor Cyan

while ($true) {
    # Laske seuraava batch-numero
    $koeetBase = Join-Path $PSScriptRoot "kokeet"
    $olemassa  = Get-ChildItem -Path $koeetBase -Directory -ErrorAction SilentlyContinue |
                 Where-Object { $_.Name -match '^\d{3}$' } |
                 Sort-Object Name
    $batch     = if ($olemassa) { "{0:D3}" -f ([int]($olemassa[-1].Name) + 1) } else { "001" }

    Write-Host ""
    Write-Host "=== Batch $batch ===" -ForegroundColor Magenta

    for ($repo = 1; $repo -le $repoLkm; $repo++) {
        $timestamp = Get-Date -Format "dd.MM.yyyy HH:mm:ss"
        Write-Host ""
        Write-Host "[$timestamp] Batch $batch - Repo $repo / $repoLkm" -ForegroundColor Yellow

        & $scriptPath -Repo $repo -Batch $batch

        if ($repo -lt $repoLkm) {
            $seuraava = (Get-Date).AddSeconds($intervalSekunnit).ToString("HH:mm:ss")
            Write-Host "Repo $repo valmis. Seuraava ajo klo $seuraava." -ForegroundColor Green
            Start-Sleep -Seconds $intervalSekunnit
        }
    }

    Write-Host ""
    Write-Host "=== Batch $batch valmis ===" -ForegroundColor Magenta
}
