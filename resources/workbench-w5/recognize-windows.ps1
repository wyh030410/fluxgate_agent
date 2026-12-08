$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$audioStream = $null
$recognizer = $null
$audioBytes = $null

try {
  $encodedAudio = [Console]::In.ReadToEnd().Trim()
  if ([string]::IsNullOrWhiteSpace($encodedAudio)) {
    throw 'audio_missing'
  }
  $audioBytes = [Convert]::FromBase64String($encodedAudio)
  try {
    Add-Type -AssemblyName System.Speech
  } catch {
    [Console]::Out.WriteLine('{"ok":false,"error":"speech_unavailable"}')
    exit 21
  }

  $recognizerInfo = [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers() |
    Where-Object { $_.Culture.Name -eq 'zh-CN' } |
    Select-Object -First 1
  if ($null -eq $recognizerInfo) {
    [Console]::Out.WriteLine('{"ok":false,"error":"zh_recognition_pack_missing"}')
    exit 20
  }

  $recognizer = [System.Speech.Recognition.SpeechRecognitionEngine]::new($recognizerInfo)
  $recognizer.LoadGrammar([System.Speech.Recognition.DictationGrammar]::new())
  $audioStream = [System.IO.MemoryStream]::new($audioBytes, $false)
  $recognizer.SetInputToWaveStream($audioStream)
  $segments = [System.Collections.Generic.List[string]]::new()
  while ($null -ne ($result = $recognizer.Recognize([TimeSpan]::FromSeconds(30)))) {
    if (-not [string]::IsNullOrWhiteSpace($result.Text)) {
      $segments.Add($result.Text)
    }
  }
  $text = $segments -join ' '
  [Console]::Out.WriteLine((ConvertTo-Json -InputObject @{ ok = $true; text = $text } -Compress))
} catch {
  [Console]::Out.WriteLine('{"ok":false,"error":"recognition_failed"}')
  exit 1
} finally {
  if ($null -ne $audioStream) { $audioStream.Dispose() }
  if ($null -ne $recognizer) { $recognizer.Dispose() }
  if ($null -ne $audioBytes) { [Array]::Clear($audioBytes, 0, $audioBytes.Length) }
  $audioBytes = $null
  $encodedAudio = $null
}
