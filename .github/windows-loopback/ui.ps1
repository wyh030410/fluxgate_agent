param([Parameter(Mandatory)][string]$Label, [Parameter(Mandatory)][string]$Installer, [switch]$RestartOnly, [switch]$Workbench, [ValidateSet("error","ready")][string]$WorkbenchExpected = "error", [ValidateSet("401","402","403")][string]$OnlyAccount)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public static class QaMouse { [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, int data, System.UIntPtr extra); }'
$evidence = Join-Path $PWD "evidence/$Label"
New-Item $evidence -ItemType Directory -Force | Out-Null
$app = Join-Path $env:LOCALAPPDATA 'Programs\Fluxgate\Fluxgate.exe'
$env:FLUXGATE_SITE_ORIGIN = 'http://127.0.0.1:17634'
$env:FLUXGATE_STUDIO_USER_DATA = Join-Path $env:RUNNER_TEMP "qa-$Label"
$log = Join-Path $env:FLUXGATE_STUDIO_USER_DATA 'logs/startup.log'
function Stop-App {
    Get-Process Fluxgate -ErrorAction SilentlyContinue | Stop-Process -Force
    if ($script:trace -and (Test-Path $script:trace)) {
        Get-Content $script:trace | ForEach-Object { $_ -replace '\x1b\[[0-9;]*m', '' } |
            Where-Object { $_ -match '^\[backend\] .* GET /api/v1/(workbench/(usage|info|settings)|integration/(status|usage/(summary|trend|models|logs)))( \d{3} \d+ms)?$' } |
            Add-Content (Join-Path $evidence 'local-request-boundary.txt')
    }
}
function App-Windows {
    $root = [Windows.Automation.AutomationElement]::RootElement
    $pids = @(Get-Process Fluxgate -ErrorAction SilentlyContinue | ForEach-Object Id)
    if (!$pids.Count) { return }
    foreach ($window in $root.FindAll([Windows.Automation.TreeScope]::Children, [Windows.Automation.Condition]::TrueCondition)) {
        try {
            if ($window.Current.ProcessId -in $pids) { $window }
        } catch {}
    }
}
function Elements {
    foreach ($window in (App-Windows)) {
        try {
            foreach ($item in $window.FindAll([Windows.Automation.TreeScope]::Descendants, [Windows.Automation.Condition]::TrueCondition)) {
                if ($item.Current.Name) { $item }
            }
        } catch {}
    }
}
function Press([string]$Pattern, [int]$Seconds = 18) {
    $end = (Get-Date).AddSeconds($Seconds)
    do {
        foreach ($item in (Elements)) {
            try { $name = $item.Current.Name } catch { continue }
            if ($name -notmatch $Pattern) { continue }
            foreach ($patternType in @([Windows.Automation.InvokePattern]::Pattern, [Windows.Automation.SelectionItemPattern]::Pattern, [Windows.Automation.TogglePattern]::Pattern)) {
                $patternObject = $null
                if ($item.TryGetCurrentPattern($patternType, [ref]$patternObject)) {
                    if ($patternObject -is [Windows.Automation.InvokePattern]) { $patternObject.Invoke() }
                    elseif ($patternObject -is [Windows.Automation.SelectionItemPattern]) { $patternObject.Select() }
                    else { $patternObject.Toggle() }
                    Write-Host "UIA invoked $name"
                    return
                }
            }
            try {
                $item.SetFocus()
                [Windows.Forms.SendKeys]::SendWait('{ENTER}')
                Write-Host "UIA focused $name"
                return
            } catch {}
        }
        Start-Sleep -Seconds 1
    } while ((Get-Date) -lt $end)
    throw "UI control unavailable: $Pattern"
}
function Tree {
    (Elements | ForEach-Object { "$($_.Current.ControlType.ProgrammaticName) $($_.Current.Name)" }) -join [Environment]::NewLine
}
function Save-UI([string]$Name) {
    try { Tree | Set-Content -Encoding utf8 (Join-Path $evidence "$Name.txt") } catch {}
    try {
        $window = App-Windows | Sort-Object { $_.Current.BoundingRectangle.Width * $_.Current.BoundingRectangle.Height } -Descending | Select-Object -First 1
        if (!$window) { return }
        $rect = $window.Current.BoundingRectangle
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
function Capture-Trend {
    $window = App-Windows | Sort-Object { $_.Current.BoundingRectangle.Width } -Descending | Select-Object -First 1
    if (!$window) { return }
    $rect = $window.Current.BoundingRectangle
    [Windows.Forms.Cursor]::Position = [Drawing.Point]::new([int]($rect.X + $rect.Width * 0.75), [int]($rect.Y + $rect.Height * 0.74))
    [QaMouse]::mouse_event(0x800, 0, 0, -600, [UIntPtr]::Zero)
    Start-Sleep -Seconds 1
    Save-UI 'A-7d-trend-and-models'
    $axis = @(Elements | Where-Object { $_.Current.Name -match '^\d{2}-\d{2}$' } |
        ForEach-Object { $_.Current.BoundingRectangle } | Where-Object { !$_.IsEmpty -and $_.Y -gt 0 } |
        Sort-Object X -Unique)
    if ($axis.Count -ne 2) { return }
    $left = $axis[0].X
    $width = $axis[1].Right - $left
    foreach ($point in @(0.25, 0.75)) {
        [Windows.Forms.Cursor]::Position = [Drawing.Point]::new([int]($left + $width * $point), [int]($axis[0].Y - 26))
        Start-Sleep -Seconds 2
        Save-UI "A-7d-trend-point-$point"
    }
}
function Start-App([string]$Profile = '') {
    if ($Profile) {
        $env:FLUXGATE_STUDIO_USER_DATA = Join-Path $env:RUNNER_TEMP "qa-$Label-$Profile"
        $script:log = Join-Path $env:FLUXGATE_STUDIO_USER_DATA 'logs/startup.log'
    }
    $script:trace = Join-Path $env:RUNNER_TEMP "qa-$Label-$Profile-stdout.txt"
    Start-Process $app -ArgumentList @('--force-renderer-accessibility', '--no-proxy-server') -RedirectStandardOutput $trace | Out-Null
    for ($i = 0; $i -lt 24; $i++) {
        Start-Sleep -Seconds 2
        if ((Test-Path $log) -and (Select-String -Path $log -Pattern 'backend healthy|backend ready' -Quiet)) { return }
        if ((Test-Path $log) -and (Select-String -Path $log -Pattern 'backend exited code=' -Quiet)) { break }
    }
    throw 'Packaged backend failed to reach ready state'
}
function Open-Usage {
    try { Press '^(Close settings|关闭设置)$' 2 } catch {}
    Press '^(Creative|Create|创作)$' 22
    Start-Sleep -Seconds 2
    try { Press '^(Usage|用量)$' 3 }
    catch {
        try { Press '^(Account & settings|账户与设置|Settings|Open settings|设置|打开设置|Preferences|偏好设置)$|qa-usage-[abc]' 8 }
        catch { Press '^(Account & Usage|账户与用量|Account|账号|账户)$' 5 }
        try { Press '^(Account & Usage|账户与用量)$' 3 } catch {}
        if ((Tree) -notmatch 'Your usage|你的用量') { Press '^(Usage|用量)$' }
    }
}
function Open-WorkbenchUsage {
    try { Press '^(Close settings|关闭设置)$' 2 } catch {}
    Press '^(Code|Coding|编程|编程模式)$' 15
    Expect 'Coding sessions|编程会话|New coding project|新建编程项目|新会话|New session'
    Save-UI 'coding-mode'
    try { Press '^(Account & settings|Settings|Open settings|设置|打开设置|Preferences|偏好设置)$|qa-usage-[abc]' 8 }
    catch { Press '^(Account|账号|账户)$' 5 }
    Save-UI 'coding-account-menu'
    Press '^(Settings|设置)( Ctrl\+,)?$'
    Save-UI 'coding-settings'
    Press '^(Usage|使用情况)$'
    Expect 'View token usage|查看 Token 使用量'
    $accountId = (Get-Content $env:QA_ACCOUNT).Trim()
    Expect '当前接入|Current connection|接入方式|Connection'
    if ($WorkbenchExpected -eq 'error') {
        Expect '账号用量加载失败|Account usage could not be loaded'
    } else {
        $balance = @{ '401' = '10'; '402' = '20'; '403' = '0' }[$accountId]
        Expect "(?m)ControlType.Text USD $balance\s*$"
        if ((Tree) -match '账号用量加载失败|Account usage could not be loaded') { throw 'Workbench reports a usage error' }
        $otherBalances = (@('10', '20', '0') | Where-Object { $_ -ne $balance }) -join '|'
        if ((Tree) -match "(?m)ControlType.Text USD ($otherBalances)\s*$") { throw 'Another account balance is visible' }
    }
    Save-UI "workbench-usage-$accountId"
}
function Login-QA {
    try { Press '^Log in$' 8 }
    catch { Press '^(Sign in|登录)( to Fluxgate( Agent)?| Fluxgate( Agent)?)?$' }
    Press '^Approve QA account$'
    Start-Sleep -Seconds 3
    if ($Workbench) { Open-WorkbenchUsage }
    Open-Usage
    Expect 'Last 7 days|近 7 天'
}
try {
    Stop-App
    $installResult = Start-Process $Installer -ArgumentList '/S' -Wait -PassThru
    if ($installResult.ExitCode -ne 0) { throw "Installer exit $($installResult.ExitCode)" }
    & node -e "const b=require('fs').readFileSync(process.argv[1]);const j=JSON.parse(b.subarray(16,16+b.readUInt32LE(12)));const f=j.files['package.json'];const base=8+b.readUInt32LE(4)+Number(f.offset);console.log('Installed package version',JSON.parse(b.subarray(base,base+f.size)).version)" (Join-Path (Split-Path $app) 'resources/app.asar')
    if ($LASTEXITCODE) { throw 'Could not read installed package version' }
    if ($OnlyAccount) {
        Set-Content $env:QA_ACCOUNT $OnlyAccount
        Start-App $OnlyAccount
        Login-QA
        switch ($OnlyAccount) {
            '401' {
                Press 'Last 7 days|近 7 天'
                Expect 'Spend trend|消费趋势'
                Expect 'qa-claude'
                Expect '24\s*/\s*7'
                if ((Tree) -match 'qa-private-b') { throw 'B usage visible in A' }
            }
            '402' {
                Expect 'qa-private-b'
                if ((Tree) -match 'qa-claude|qa-old') { throw 'A usage visible in B' }
            }
            '403' {
                Expect 'No usage logs yet|暂无调用记录'
                Expect 'No model usage in this period|暂无模型调用记录'
                if ((Tree) -match 'qa-claude|qa-old|qa-private-b') { throw 'Another account has usage visible in C' }
            }
        }
        Save-UI "creative-usage-$OnlyAccount"
        'UI assertions passed' | Set-Content (Join-Path $evidence 'result.txt')
        return
    }
    Set-Content $env:QA_ACCOUNT '401'
    Start-App 'A'
    Login-QA
    Press 'Last 7 days|近 7 天'
    Expect '7\.30?'
    Expect 'Spend trend|消费趋势'
    Expect 'qa-claude'
    Expect '24\s*/\s*7'
    Expect 'qa-old'
    Expect '13\s*/\s*4'
    Expect '11\s*/\s*3'
    Save-UI 'A-7d'
    if (!$RestartOnly -and !$Workbench) { Capture-Trend }
    Press 'Last 30 days|近 30 天'
    Expect '24\s*/\s*7'
    Save-UI 'A-30d'
    Press '^Studio only$|^仅 Fluxgate Agent$'
    Expect '11\s*/\s*3'
    Start-Sleep -Seconds 2
    if ((Tree) -match 'qa-old|13\s*/\s*4') { throw 'Studio filter still shows other-client rows' }
    Save-UI 'A-studio'
    Stop-App
    $remaining = if ($RestartOnly) { @() } else { @('B:402', 'C:403') }
    foreach ($case in $remaining) {
        $name, $id = $case.Split(':')
        Set-Content $env:QA_ACCOUNT $id
        Start-App $name
        Login-QA
        if ($name -eq 'B') {
            Expect 'qa-private-b'
            if ((Tree) -match 'qa-claude|qa-old') { throw 'A usage visible in B' }
        } else {
            Expect 'No usage logs yet|暂无调用记录'
            Expect 'No model usage in this period|暂无模型调用记录'
        }
        Save-UI $name
        Stop-App
    }
    Start-App 'A'
    Expect 'qa-usage-a' 30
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
            $_ -match 'backend (forked|spawned|exited|healthy|ready|stderr)|workbench runtime:|KnownFolder|ETIMEDOUT|Error:|login window|launch recovery|machine policy'
        } | ForEach-Object {
            $_ -replace [regex]::Escape($env:RUNNER_TEMP), '<runner-temp>' -replace [regex]::Escape($env:LOCALAPPDATA), '<local-appdata>'
        } | Set-Content (Join-Path $evidence 'startup.txt')
    }
    Stop-App
}
