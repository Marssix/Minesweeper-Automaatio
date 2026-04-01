param(
    [ValidateRange(1,5)]
    [int]$Repo = 0,
    [string]$Batch = "001"
)

$ErrorActionPreference = "Stop"

$repos = @(
    [PSCustomObject]@{ Nimi = "github/spec-kit";                        URL = "https://github.com/github/spec-kit" }
    [PSCustomObject]@{ Nimi = "Pimzino/claude-code-spec-workflow";      URL = "https://github.com/Pimzino/claude-code-spec-workflow" }
    [PSCustomObject]@{ Nimi = "jabelk/claude-speckit-template";         URL = "https://github.com/jabelk/claude-speckit-template" }
    [PSCustomObject]@{ Nimi = "marcusgoll/Spec-Flow";                   URL = "https://github.com/marcusgoll/Spec-Flow" }
    [PSCustomObject]@{ Nimi = "gotalab/cc-sdd";                         URL = "https://github.com/gotalab/cc-sdd" }
)

if ($Repo -eq 0) {
    Write-Host ""
    Write-Host "Valitse repo:" -ForegroundColor Yellow
    for ($i = 0; $i -lt $repos.Count; $i++) {
        Write-Host "  [$($i+1)] $($repos[$i].Nimi)"
    }
    Write-Host ""
    $Repo = [int](Read-Host "Numero (1-$($repos.Count))")
}

$valittu  = $repos[$Repo - 1]
$repoNimi = $valittu.Nimi.Split("/")[1]
$KOE_BASE = Join-Path (Join-Path $PSScriptRoot "kokeet") $Batch
$KOE      = Join-Path $KOE_BASE $repoNimi

New-Item -ItemType Directory -Path $KOE_BASE -Force | Out-Null

Write-Host "Valittu: $($valittu.Nimi) [batch $Batch]" -ForegroundColor Green
$LOG_TOTEUTUS = Join-Path $KOE "${repoNimi}_toteutus.txt"
$LOG_ANALYYSI = Join-Path $KOE "${repoNimi}_analyysi.txt"

Write-Host ""
Write-Host "[1/5] Kloonataan $($valittu.Nimi) -> kokeet\$Batch\$repoNimi ..." -ForegroundColor Cyan
git clone $valittu.URL $KOE

Write-Host "[2/5] Siirrytaan hakemistoon $KOE" -ForegroundColor Cyan
Set-Location $KOE

Write-Host "[3/5] Kaynnistetaan suunnittelu (claude)..." -ForegroundColor Cyan
$PROMPT_SUUNNITTELU = "todo: 1. lue ohjeet. 2. suunnittele minesweeper ohjeiden mukaisesti."
claude --add-dir $KOE --permission-mode bypassPermissions --print $PROMPT_SUUNNITTELU | Tee-Object -FilePath $LOG_TOTEUTUS

Write-Host "[4/5] Kaynnistetaan toteutus (claude)..." -ForegroundColor Cyan
$PROMPT_TOTEUTUS = "todo: toteuta minesweeper edellisen suunnitelman mukaisesti"
claude --continue --add-dir $KOE --permission-mode bypassPermissions --print $PROMPT_TOTEUTUS | Tee-Object -FilePath $LOG_TOTEUTUS -Append

Write-Host "[5/5] Kaynnistetaan analyysi (claude)..." -ForegroundColor Cyan
$PROMPT_ANALYYSI = "analysoi tehty toteutus: teknologia, dokumentaatio, testit. kirjoita tulokset tiedostoon ${repoNimi}.md"
claude --add-dir $KOE --permission-mode bypassPermissions --print $PROMPT_ANALYYSI | Tee-Object -FilePath $LOG_ANALYYSI

Write-Host ""
Write-Host "Valmis!" -ForegroundColor Green
Write-Host "  Tulokset : $KOE\${repoNimi}.md"
Write-Host "  Toteutus : $LOG_TOTEUTUS"
Write-Host "  Analyysi : $LOG_ANALYYSI"
