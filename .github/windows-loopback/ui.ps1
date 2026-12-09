param([Parameter(Mandatory)][string]$Label, [Parameter(Mandatory)][string]$Installer)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
$evidence = Join-Path $PWD "evidence/$Label"
New-Item $evidence -ItemType Directory -Force | Out-Null
$app = Join-Path $env:LOCALAPPDATA 'Programs\Fluxgate\Fluxgate.exe'
$env:FLUXGATE_SITE_ORIGIN = 'http://127.0.0.1:17634'
$env:FLUXGATE_STUDIO_USER_DATA = Join-Path $env:RUNNER_TEMP "qa-$Label"
$log = Join-Path $env:FLUXGATE_STUDIO_USER_DATA 'logs/startup.log'
function Stop-App {
    Get-Process Fluxgate -ErrorAction SilentlyContinue | Stop-Process -Force
}
function Elements {
    $root = [Windows.Automation.AutomationElement]::RootElement
    foreach ($proc in (Get-Process Fluxgate -ErrorAction SilentlyContinue)) {
        if (!$proc.MainWindowHandle) { continue }
        try {
            $window = [Windows.Automation.AutomationElement]::FromHandle($proc.MainWindowHandle)
            foreach ($item in $window.FindAll([Windows.Automation.TreeScope]::Descendants, [Windows.Automation.Condition]::TrueCondition)) {
                if ($item.Current.Name) { $item }
            }
        } catch [Windows.Automation.ElementNotAvailableException] {}
    }
    foreach ($window in $root.FindAll([Windows.Automation.TreeScope]::Children, [Windows.Automation.Condition]::TrueCondition)) {
        if ($window.Current.Name -notmatch 'Fluxgate|Isolated QA consent') { continue }
        if ((Get-Process -Id $window.Current.ProcessId -ErrorAction SilentlyContinue).ProcessName -ne 'Fluxgate') { continue }
        foreach ($item in $window.FindAll([Windows.Automation.TreeScope]::Descendants, [Windows.Automation.Condition]::TrueCondition)) {
            if ($item.Current.Name) { $item }
        }
    }
}
function Press([string]$Pattern, [int]$Seconds = 18) {
    $end = (Get-Date).AddSeconds($Seconds)
    do {
        foreach ($item in (Elements)) {
            if ($item.Current.Name -notmatch $Pattern) { continue }
            foreach ($patternType in @([Windows.Automation.InvokePattern]::Pattern, [Windows.Automation.SelectionItemPattern]::Pattern, [Windows.Automation.TogglePattern]::Pattern)) {
                $patternObject = $null
                if ($item.TryGetCurrentPattern($patternType, [ref]$patternObject)) {
                    if ($patternObject -is [Windows.Automation.InvokePattern]) { $patternObject.Invoke() }
                    elseif ($patternObject -is [Windows.Automation.SelectionItemPattern]) { $patternObject.Select() }
                    else { $patternObject.Toggle() }
                    Write-Host "UIA invoked $($item.Current.Name)"
                    return
                }
            }
            try {
                $item.SetFocus()
                [Windows.Forms.SendKeys]::SendWait('{ENTER}')
                Write-Host "UIA focused $($item.Current.Name)"
                return
            } catch {}
        }
        Start-Sleep -Seconds 1
    } while ((Get-Date) -lt $end)
    throw "UI control unavailable: $Pattern"
}
function Tree {
    (Elements | ForEach-Object { "$($_.Current.ControlType.ProgrammaticName) $($_.Current.Name)" }) -join "\n"
}
function Save-UI([string]$Name) {
    Tree | Set-Content -Encoding utf8 (Join-Path $evidence "$Name.txt")
    try {
        $proc = Get-Process Fluxgate | Where-Object MainWindowHandle | Select-Object -First 1
        if (!$proc) { return }
        $rect = [Windows.Automation.AutomationElement]::FromHandle($proc.MainWindowHandle).Current.BoundingRectangle
        $windowBounds = [Drawing.Rectangle]::new([int]$rect.X, [int]$rect.Y, [int]$rect.Width, [int]$rect.Height)
        $bounds = [Drawing.Rectangle]::Intersect($windowBounds, [Windows.Forms.Screen]::PrimaryScreen.Bounds)
        if ($bounds.IsEmpty) { return }
        $bitmap = [Drawing.Bitmap]::new($bounds.Width, $bounds.Height)
        $graphics = [Drawing.Graphics]::FromImage($bitmap)
        $graphics.CopyFromScreen($bounds.Location, [Drawing.Point]::Empty, $bounds.Size)
        $bitmap.Save((Join-Path $evidence "$Name.png"), [Drawing.Imaging.ImageFormat]::Png)
        $graphics.Dispose()
        $bitmap.Dispose()
    } catch { Write-Host "Screenshot unavailable: $($_.Exception.GetType().Name)" }
}
function Expect([string]$Pattern, [int]$Seconds = 15) {
    $end = (Get-Date).AddSeconds($Seconds)
    do {
        if ((Tree) -match $Pattern) { Write-Host "PASS UIA $Pattern"; return }
        Start-Sleep -Seconds 1
    } while ((Get-Date) -lt $end)
    throw "Rendered text missing: $Pattern"
}
function Start-App([string]$Profile = '') {
    if ($Profile) {
        $env:FLUXGATE_STUDIO_USER_DATA = Join-Path $env:RUNNER_TEMP "qa-$Label-$Profile"
        $script:log = Join-Path $env:FLUXGATE_STUDIO_USER_DATA 'logs/startup.log'
    }
    Start-Process $app -ArgumentList '--force-renderer-accessibility' | Out-Null
    for ($i = 0; $i -lt 24; $i++) {
        Start-Sleep -Seconds 2
        if ((Test-Path $log) -and (Select-String -Path $log -Pattern 'backend healthy|backend ready' -Quiet)) { return }
        if ((Test-Path $log) -and (Select-String -Path $log -Pattern 'backend exited code=' -Quiet)) { break }
    }
    throw 'Packaged backend failed to reach ready state'
}
function Open-Usage {
    try { Press '^(Usage|用量)$' 3 }
    catch {
        try { Press '^(Account & settings|账户与设置|Settings|Open settings|设置|打开设置|Preferences|偏好设置)$' 5 }
        catch { Press '^(Account & Usage|账户与用量|Account|账号|账户)$' 5 }
        try { Press '^(Account & Usage|账户与用量)$' 2 } catch {}
        Press '^(Usage|用量)$'
    }
}
function Login-QA {
    Press '^(Sign in|Log in|登录)( to Fluxgate( Agent)?| Fluxgate( Agent)?)?$'
    Press '^Approve QA account$'
    Expect 'Last 7 days|近 7 天'
}
try {
    Stop-App
    $installResult = Start-Process $Installer -ArgumentList '/S' -Wait -PassThru
    if ($installResult.ExitCode -ne 0) { throw "Installer exit $($installResult.ExitCode)" }
    & node -e "const b=require('fs').readFileSync(process.argv[1]);const j=JSON.parse(b.subarray(16,16+b.readUInt32LE(12)));const f=j.files['package.json'];const base=8+b.readUInt32LE(4)+Number(f.offset);console.log('Installed package version',JSON.parse(b.subarray(base,base+f.size)).version)" (Join-Path (Split-Path $app) 'resources/app.asar')
    if ($LASTEXITCODE) { throw 'Could not read installed package version' }
    Set-Content $env:QA_ACCOUNT '401'
    Start-App 'A'
    Open-Usage
    Login-QA
    Press 'Last 7 days|近 7 天'
    Expect '7\.30'
    Expect 'Spend trend|消费趋势'
    Expect 'qa-claude'
    Expect '24\s*/\s*7'
    Expect 'qa-old'
    Expect '13\s*/\s*4'
    Expect '11\s*/\s*3'
    Save-UI 'A-7d'
    Press 'Last 30 days|近 30 天'
    Expect '24\s*/\s*7'
    Save-UI 'A-30d'
    Press '^Studio only$|^仅 Fluxgate Agent$'
    Expect '11\s*/\s*3'
    Start-Sleep -Seconds 2
    if ((Tree) -match 'qa-old|13\s*/\s*4') { throw 'Studio filter still shows other-client rows' }
    Save-UI 'A-studio'
    Stop-App
    foreach ($case in @(@('B','402'), @('C','403'))) {
        Set-Content $env:QA_ACCOUNT $case[1]
        Start-App $case[0]
        Open-Usage
        Login-QA
        if ($case[0] -eq 'B') {
            Expect 'qa-private-b'
            if ((Tree) -match 'qa-claude|qa-old') { throw 'A usage visible in B' }
        } else {
            Expect 'No usage logs yet|暂无调用记录'
            Expect 'No model usage in this period|暂无模型调用记录'
        }
        Save-UI $case[0]
        Stop-App
    }
    Start-App 'A'
    Open-Usage
    Expect 'qa-claude'
    Save-UI 'A-restart'
    'UI assertions passed' | Set-Content (Join-Path $evidence 'result.txt')
} catch {
    $_.Exception.Message | Set-Content (Join-Path $evidence 'result.txt')
    Save-UI 'failure'
    throw
} finally {
    if (Test-Path $log) {
        Get-Content $log | Where-Object {
            $_ -match 'backend (forked|spawned|exited|healthy|ready)|workbench runtime:|KnownFolder|ETIMEDOUT|Error:'
        } | ForEach-Object {
            $_ -replace [regex]::Escape($env:RUNNER_TEMP), '<runner-temp>' -replace [regex]::Escape($env:LOCALAPPDATA), '<local-appdata>'
        } | Set-Content (Join-Path $evidence 'startup.txt')
    }
    Stop-App
}
