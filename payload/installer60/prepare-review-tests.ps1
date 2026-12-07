$ErrorActionPreference = 'Stop'
$payload = Split-Path $PSScriptRoot -Parent
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('varna-prepare-' + [guid]::NewGuid().ToString('N'))
$studio = Join-Path $testRoot 'Varna_Motion_Studio'
$manifestPath = Join-Path $studio 'PACKAGE_MANIFEST.json'
$buildPath = Join-Path $testRoot 'BUILD_INFO.json'
$prepare = Join-Path $testRoot 'PREPARE_GITHUB_DOWNLOAD.ps1'
$shell = (Get-Process -Id $PID).Path

function Write-FixtureManifest($ui, $entries) {
    @{ ui = $ui; platform = 'Windows'; version = '4.5.0-rc.47'; files = @($entries) } |
        ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $manifestPath -Encoding UTF8
}
function Write-FixtureDelivery($count) {
    @{ ui = 91; platform = 'Windows'; version = '4.5.0-rc.47'; manifestFiles = $count } |
        ConvertTo-Json | Set-Content -LiteralPath $buildPath -Encoding UTF8
}
function Assert-Preparation($case, $code, $message) {
    $result = & $shell -NoLogo -NoProfile -File $prepare 2>&1 | Out-String
    if ($LASTEXITCODE -ne $code -or $result -notmatch [regex]::Escape($message)) {
        throw "$case failed. Expected exit $code and '$message'. Output: $result"
    }
    Write-Host "PASS $case"
}

try {
    New-Item -ItemType Directory -Path $studio -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $payload 'PREPARE_GITHUB_DOWNLOAD.ps1') -Destination $prepare
    $relative = 'file with spaces.txt'
    $file = Join-Path $studio $relative
    [IO.File]::WriteAllText($file, 'verified fixture')
    $entry = @{ path = $relative; bytes = (Get-Item -LiteralPath $file).Length; sha256 = (Get-FileHash -LiteralPath $file).Hash }

    Write-FixtureDelivery 1
    Write-FixtureManifest 91 @($entry)
    Assert-Preparation 'matching Windows delivery and file hash' 0 'All 1 Windows payload files verified.'

    Write-FixtureManifest $null @($entry)
    Assert-Preparation 'missing UI metadata' 1 'Unexpected UI91 Windows manifest.'
    Write-FixtureManifest 91 @($entry)

    Write-FixtureDelivery 2
    Assert-Preparation 'stale expected file count' 1 'Expected 2 Windows payload files in the manifest, found 1.'
    Write-FixtureDelivery 1

    [IO.File]::WriteAllText($file, 'tampered fixture')
    Assert-Preparation 'same-size hash mismatch' 1 'Package checksum mismatch: file with spaces.txt'
    [IO.File]::WriteAllText($file, 'verified fixture')

    Write-FixtureDelivery 2
    Write-FixtureManifest 91 @($entry, $entry)
    Assert-Preparation 'duplicate manifest entry' 1 'Unsafe or duplicate manifest path: file with spaces.txt'

    Write-FixtureDelivery 1
    $escape = @{ path = '../outside.txt'; bytes = $entry.bytes; sha256 = $entry.sha256 }
    Write-FixtureManifest 91 @($escape)
    Assert-Preparation 'path traversal' 1 'Unsafe or duplicate manifest path: ../outside.txt'
} finally {
    if (Test-Path -LiteralPath $testRoot) { Remove-Item -LiteralPath $testRoot -Recurse -Force }
}
