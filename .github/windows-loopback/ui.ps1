param([Parameter(Mandatory)][string]$Label, [Parameter(Mandatory)][string]$Installer, [string]$UpgradeInstaller, [switch]$RestartOnly, [switch]$Workbench, [ValidateSet("error","ready")][string]$WorkbenchExpected = "error", [ValidateSet("401","402","403")][string]$OnlyAccount)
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
    try {
        (Tree) -replace [regex]::Escape($env:RUNNER_TEMP), '<runner-temp>' -replace [regex]::Escape($env:LOCALAPPDATA), '<local-appdata>' |
            Set-Content -Encoding utf8 (Join-Path $evidence "$Name.txt")
    } catch {}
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
    $script:trace = Join-Path $env:RUNNER_TEMP "qa-$Label-$Profile-$([guid]::NewGuid().ToString('N'))-stdout.txt"
    $script:startupOffset = if (Test-Path $log) { @(Get-Content $log).Count } else { 0 }
    $script:appProcess = Start-Process $app -ArgumentList @('--force-renderer-accessibility', '--no-proxy-server') -RedirectStandardOutput $trace -PassThru
    for ($i = 0; $i -lt 24; $i++) {
        Start-Sleep -Seconds 2
        $startup = if (Test-Path $log) { Get-Content $log | Select-Object -Skip $script:startupOffset }
        if ($startup -match 'backend healthy|backend ready') { return }
        if ($script:appProcess.HasExited -or $startup -match 'backend exited code=') { break }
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
function Open-CodingSettings {
    try { Press '^(Close settings|关闭设置)$' 2 } catch {}
    Press '^(Code|Coding|编程|编程模式)$' 15
    Expect 'Coding sessions|编程会话|New coding project|新建编程项目|新会话|New session'
    try { Press '^(Account & settings|Settings|Open settings|设置|打开设置|Preferences|偏好设置)$|qa-usage-[abc]' 8 }
    catch { Press '^(Account|账号|账户)$' 5 }
    Press '^(Settings|设置)( Ctrl\+,)?$'
}
function Open-WorkbenchUsage {
    Open-CodingSettings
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
function Record([string]$Message) {
    $Message | Tee-Object -FilePath (Join-Path $evidence 'assertions.txt') -Append | Write-Host
}
function Install-Packaged([string]$Phase, [string]$Path) {
    $installerLog = Join-Path $evidence "installer-$Phase.txt"
    "UTC=$([DateTime]::UtcNow.ToString('o')) silent NSIS /S; SHA-256=$((Get-FileHash -LiteralPath $Path).Hash.ToLower())" |
        Set-Content $installerLog
    $result = Start-Process $Path -ArgumentList '/S' -Wait -PassThru
    "UTC=$([DateTime]::UtcNow.ToString('o')) exit=$($result.ExitCode)" | Add-Content $installerLog
    if ($result.ExitCode -ne 0 -or !(Test-Path -LiteralPath $app -PathType Leaf)) {
        throw "Installer phase $Phase failed or expected executable is absent"
    }
    $asar = Join-Path (Split-Path $app) 'resources/app.asar'
    $version = & node -e "const b=require('fs').readFileSync(process.argv[1]);const j=JSON.parse(b.subarray(16,16+b.readUInt32LE(12)));const f=j.files['package.json'];const base=8+b.readUInt32LE(4)+Number(f.offset);console.log(JSON.parse(b.subarray(base,base+f.size)).version)" $asar
    if ($LASTEXITCODE -or !$version) { throw "Could not identify installed package for $Phase" }
    $hash = (Get-FileHash -LiteralPath $asar).Hash.ToLower()
    "Installed package version=$version; app.asar SHA-256=$hash; Fluxgate.exe SHA-256=$((Get-FileHash -LiteralPath $app).Hash.ToLower())" |
        Add-Content $installerLog
    return $hash
}
function Assert-RunningInstalledApp([string]$Phase) {
    if ($script:appProcess.HasExited -or $script:appProcess.Path -ne $app) { throw "Unexpected running executable for $Phase" }
    Record "PASS $Phase launched the installed Fluxgate.exe (PID $($script:appProcess.Id)); fresh backend ready"
}
function Find-Control([string]$Name, $Type) {
    $end = (Get-Date).AddSeconds(15)
    do {
        $control = Elements | Where-Object { $_.Current.ControlType -in $Type -and $_.Current.Name -match $Name } | Select-Object -First 1
        if ($control) { return $control }
        Start-Sleep 1
    } while ((Get-Date) -lt $end)
    throw "Control unavailable: $Name"
}
function Prefix-Input {
    $edit = Find-Control '^(fluxgate/|qa-r1-upgrade/|Branch prefix|分支前缀)$' ([Windows.Automation.ControlType]::Edit)
    return $edit
}
function Prefix-Value {
    $edit = Prefix-Input
    return $edit.GetCurrentPattern([Windows.Automation.ValuePattern]::Pattern).Current.Value
}
function Edit-Prefix {
    $edit = Prefix-Input
    $rect = $edit.Current.BoundingRectangle
    if ($rect.IsEmpty) { throw 'Branch prefix input is outside the visible settings pane' }
    [Windows.Forms.Cursor]::Position = [Drawing.Point]::new([int]($rect.X + $rect.Width / 2), [int]($rect.Y + $rect.Height / 2))
    [QaMouse]::mouse_event(0x2, 0, 0, 0, [UIntPtr]::Zero)
    [QaMouse]::mouse_event(0x4, 0, 0, 0, [UIntPtr]::Zero)
    [Windows.Forms.SendKeys]::SendWait('^a')
    [Windows.Forms.SendKeys]::SendWait('qa-r1-upgrade/')
    [Windows.Forms.SendKeys]::SendWait('{TAB}')
}
function Detailed-TranscriptSelected {
    $radio = Find-Control '^(详细|Detailed|Verbose)$' ([Windows.Automation.ControlType]::RadioButton)
    $selection = $null
    if ($radio.TryGetCurrentPattern([Windows.Automation.SelectionItemPattern]::Pattern, [ref]$selection)) {
        return $selection.Current.IsSelected
    }
    $legacy = $radio.GetCurrentPattern([Windows.Automation.LegacyIAccessiblePattern]::Pattern)
    return [bool]($legacy.Current.State -band 0x12)
}
function Open-CodePreferences {
    Open-CodingSettings
    Press '^Code$'
    Expect '分支前缀|Branch prefix'
}
function Assert-Preferences([string]$Phase) {
    if ((Prefix-Value) -ne 'qa-r1-upgrade/') { throw "$Phase branch prefix was not saved" }
    Record "PASS $Phase branch prefix qa-r1-upgrade/"
    if (!(Detailed-TranscriptSelected)) { throw "$Phase detailed transcript preference was not selected" }
    Record "PASS $Phase default transcript view Detailed"
    Save-UI "$Phase-code-preferences"
}
function Tray-CloseToggle {
    Press '^(桌面应用|Desktop app|Desktop application)$'
    $toggle = Find-Control '^(关闭窗口时最小化到托盘|Minimize to tray on close)$' @(
        [Windows.Automation.ControlType]::CheckBox, [Windows.Automation.ControlType]::Button)
    return $toggle.GetCurrentPattern([Windows.Automation.TogglePattern]::Pattern)
}
function Assert-CloseExits([string]$Phase) {
    if ((Tray-CloseToggle).Current.ToggleState -ne [Windows.Automation.ToggleState]::Off) {
        throw "$Phase minimize to tray on close is not off"
    }
    Record "PASS $Phase minimize to tray on close Off"
    Save-UI "$Phase-desktop-preferences"
    Press '^(Close settings|关闭设置)$'
}
function Close-AppNormally {
    $script:appProcess.Refresh()
    if (!$script:appProcess.CloseMainWindow()) { throw 'Could not request a normal r1 window close' }
    if (!$script:appProcess.WaitForExit(60000)) { throw 'The r1 app did not exit after normal window close' }
    for ($i = 0; $i -lt 10 -and (Get-Process Fluxgate -ErrorAction SilentlyContinue); $i++) { Start-Sleep 1 }
    if ($script:appProcess.ExitCode -ne 0 -or (Get-Process Fluxgate -ErrorAction SilentlyContinue)) { throw 'The r1 app did not exit cleanly' }
    if (!(Get-Content $log | Select-Object -Skip $script:startupOffset | Select-String 'backend stopped cleanly')) {
        throw 'The r1 startup log did not confirm clean backend shutdown'
    }
    Record 'PASS normal r1 window close and clean backend shutdown before installing candidate'
}
function Run-Upgrade {
    if (Test-Path $env:FLUXGATE_STUDIO_USER_DATA) { throw 'The initial isolated profile already exists' }
    if (Test-Path $app) { throw 'Fluxgate is already installed on the initial runner' }
    $principal = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    $runner = $env:COMPUTERNAME
    $officialHash = Install-Packaged 'r1' $Installer
    Start-App
    Assert-RunningInstalledApp 'r1'
    try { Press '^Log in$' 8 }
    catch { Press '^(Sign in|登录)( to Fluxgate( Agent)?| Fluxgate( Agent)?)?$' }
    Press '^Approve QA account$'
    Expect 'qa-usage-a' 45
    Record 'PASS baseline displayed synthetic account qa-usage-a (401)'
    Open-CodePreferences
    if ((Prefix-Value) -eq 'qa-r1-upgrade/' -or (Detailed-TranscriptSelected)) { throw 'Expected the fresh defaults before setting preferences' }
    Edit-Prefix
    Press '^(详细|Detailed|Verbose)$'
    Start-Sleep 3
    Press '^(Close settings|关闭设置)$'
    Open-CodePreferences
    Assert-Preferences 'before'
    $tray = Tray-CloseToggle
    if ($tray.Current.ToggleState -ne [Windows.Automation.ToggleState]::On) { throw 'Expected the fresh default to minimize to tray' }
    $tray.Toggle()
    Start-Sleep 3
    Assert-CloseExits 'before'
    $profileDirectory = Get-Item -LiteralPath $env:FLUXGATE_STUDIO_USER_DATA
    Close-AppNormally
    if (!(Test-Path -LiteralPath $app)) { throw 'The r1 executable disappeared before the upgrade' }
    $candidateHash = Install-Packaged 'candidate' $UpgradeInstaller
    if ($officialHash -eq $candidateHash) { throw 'The installed app.asar still matches r1' }
    Record 'PASS candidate replaced the installed application payload at the same path'
    $currentProfile = Get-Item -LiteralPath $env:FLUXGATE_STUDIO_USER_DATA
    if ($currentProfile.FullName -ne $profileDirectory.FullName -or $currentProfile.CreationTimeUtc -ne $profileDirectory.CreationTimeUtc -or
        [Security.Principal.WindowsIdentity]::GetCurrent().User.Value -ne $principal -or $env:COMPUTERNAME -ne $runner) {
        throw 'Runner, Windows user, or profile changed during upgrade'
    }
    Record 'PASS both installs used the same runner, Windows user, installation path and existing profile'
    Start-App
    Assert-RunningInstalledApp 'candidate'
    Expect 'qa-usage-a' 45
    Record 'PASS candidate displayed the existing synthetic account qa-usage-a (401)'
    Open-CodePreferences
    Assert-Preferences 'after'
    Assert-CloseExits 'after'
    Open-WorkbenchUsage
    Record 'PASS candidate Coding > Settings > Usage rendered USD 10 for synthetic account 401'
    $requests = Get-Content "$PWD/evidence/fixture.txt"
    if (@($requests -match '^Synthetic consent approved 401$').Count -ne 1 -or
        @($requests -match '^GET /oauth/desktop/authorize$').Count -ne 1 -or
        @($requests -match '^Desktop token grant: authorization_code$').Count -ne 1 -or
        !($requests -match '^Desktop session account: 401$')) {
        throw 'The relay did not observe exactly one synthetic login and account 401'
    }
    Record 'PASS gateway observed exactly one OAuth authorization and code exchange across both launches'
}
try {
    if ($UpgradeInstaller) {
        Run-Upgrade
        'In-place upgrade assertions passed' | Set-Content (Join-Path $evidence 'result.txt')
        return
    }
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
            $_ -match 'backend (forked|spawned|exited|healthy|ready|stderr|stopped cleanly|stop incomplete)|window close:|quit sequence failed|workbench runtime:|KnownFolder|ETIMEDOUT|Error:|login window|launch recovery|machine policy'
        } | ForEach-Object {
            $_ -replace [regex]::Escape($env:RUNNER_TEMP), '<runner-temp>' -replace [regex]::Escape($env:LOCALAPPDATA), '<local-appdata>'
        } | Set-Content (Join-Path $evidence 'startup.txt')
    }
    Stop-App
}
