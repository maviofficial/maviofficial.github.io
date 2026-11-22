$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$port = 4173
if ($env:PORT -match '^\d+$') { $port = [int]$env:PORT }
$url = "http://localhost:$port/"

# If the dashboard is already running, reuse it instead of starting a duplicate.
try {
    Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2 | Out-Null
    Start-Process $url
    Write-Host "Le site est déjà démarré : $url"
    exit 0
} catch {
    # No local server is listening yet; continue with startup.
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host 'Node.js est introuvable. Installe Node.js puis relance ce script.' -ForegroundColor Red
    Read-Host 'Appuie sur Entrée pour fermer'
    exit 1
}

try {
    $server = Start-Process -FilePath $node.Source -ArgumentList 'server.mjs' -WorkingDirectory $PSScriptRoot -PassThru
    $ready = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        Start-Sleep -Milliseconds 500
        try {
            Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 1 | Out-Null
            $ready = $true
            break
        } catch {
            $server.Refresh()
            if ($server.HasExited) { break }
        }
    }

    if (-not $ready) {
        throw "Le serveur n'a pas démarré. Regarde sa fenêtre pour le détail."
    }

    Start-Process $url
    Write-Host "Le site Mavi est ouvert : $url"
    Write-Host 'Le serveur tourne dans sa propre fenêtre Node.js.'
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    Read-Host 'Appuie sur Entrée pour fermer'
    exit 1
}
