$ErrorActionPreference = 'Stop'
if ($env:NOVA_EXTERNAL_AUDIO -eq '1' -or (Test-Path -LiteralPath "$PSScriptRoot/.nova-external-audio")) { throw 'External audio only' }
Add-Type -AssemblyName System.Speech
Set-Location -LiteralPath "$PSScriptRoot/../motion"
[void][IO.Directory]::CreateDirectory("$PSScriptRoot/../../projects/legacy/assets")
$story = Get-Content -Raw -Encoding UTF8 story.json | ConvertFrom-Json
$i = 0
foreach ($scene in $story.scenes) {
  $i++
  $speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $speaker.Rate = 1
  $scene.voice = "nova-$i.wav"
  $path = "$PSScriptRoot/../../projects/legacy/assets/$($scene.voice)"
  $speaker.SetOutputToWaveFile($path)
  $speaker.Speak($scene.line)
  $speaker.Dispose()
  $scene.seconds = [Math]::Max(4,[Math]::Ceiling((Get-Item $path).Length / 44100 + 0.7))
}
[IO.File]::WriteAllText("$PSScriptRoot/../motion/story.json",($story | ConvertTo-Json -Depth 10))
