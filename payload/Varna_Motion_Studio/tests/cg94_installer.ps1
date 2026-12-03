$ErrorActionPreference='Stop'
$source=Split-Path $PSScriptRoot -Parent
$t=$null;$e=$null;$ast=[System.Management.Automation.Language.Parser]::ParseFile((Join-Path $source 'INSTALL_WINDOWS.ps1'),[ref]$t,[ref]$e)
if($e.Count){throw ($e|Out-String)}
$fn=$ast.Find({param($n)$n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Get-VendorInstallPlan'},$true)
Invoke-Expression $fn.Extent.Text
$env:ProgramFiles='/tmp/cg-plan94';$env:APPDATA='/tmp/cg-plan94/user'
function Get-AERoots {return '/tmp/cg-plan94/Adobe After Effects 2026/Support Files'}
$plan=@(Get-VendorInstallPlan $source|Where-Object Component -eq 'CGSudo08')
if($plan.Count -ne 3){throw ('Missing native effect/license files: '+$plan.Count)}
foreach($item in $plan){if(!(Test-Path -LiteralPath $item.Source)){throw 'Bundled component missing'};if($item.Target -match 'MediaCore' -or $item.Target -notmatch 'Plug-ins[/\\]CGSudo'){throw 'Wrong target for AE-only release'}}
function Get-AERoots {return '/tmp/cg-plan94/Adobe After Effects 2023/Support Files'}
if(@(Get-VendorInstallPlan $source|Where-Object Component -eq 'CGSudo08').Count){throw 'Unsupported Adobe version selected'}
Write-Host 'PASS CG94 installer plan: both official effects and MIT license target the AE installation only; unsupported versions excluded. No Windows/UAC executed.'
