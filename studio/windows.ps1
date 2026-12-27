param([Parameter(Mandatory=$true)][string]$Target)
$ErrorActionPreference = 'Stop'
if ($env:NOVA_EXTERNAL_AUDIO -eq '1' -or (Test-Path -LiteralPath "$PSScriptRoot/../.nova-external-audio")) { throw 'External audio only' }
Add-Type -AssemblyName System.Speech
$Data = [Console]::In.ReadToEnd() | ConvertFrom-Json
$Voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    if ($Data.voice) { $Voice.SelectVoice($Data.voice) }
    $Voice.SetOutputToWaveFile($Target)
    $Voice.Speak($Data.text)
} finally { $Voice.Dispose() }
