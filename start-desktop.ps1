# Starts the locally built OpenCode desktop app against the CLI source in F:\opencode.
# The app launches "bun" directly and needs bun.exe on PATH; npm only puts bun.cmd there.
$bunDir = 'C:\nvm4w\nodejs\node_modules\bun\bin'
$oldPath = $env:PATH
$oldCli = $env:OPENCODE_DESKTOP_CLI_DEV
$oldChannel = $env:OPENCODE_DESKTOP_SERVER_CHANNEL
try {
  $env:PATH = "$bunDir;$oldPath"
  $env:OPENCODE_DESKTOP_CLI_DEV = 'F:\opencode\packages\cli'
  # The source CLI registers its service in service-local.json; this makes the app read that file.
  $env:OPENCODE_DESKTOP_SERVER_CHANNEL = 'local'
  & 'F:\opencode\packages\desktop\target\dev-fast\opencode-desktop.exe' --live --plugin-hot
} finally {
  $env:PATH = $oldPath
  $env:OPENCODE_DESKTOP_CLI_DEV = $oldCli
  $env:OPENCODE_DESKTOP_SERVER_CHANNEL = $oldChannel
}
