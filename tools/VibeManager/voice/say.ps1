# 2026-12-02 VMO jarvis voice: text -> speech (System.Speech, installed voices). Text comes from a UTF-8 file (argument-safe for Korean)
# usage: powershell.exe -NoProfile -ExecutionPolicy Bypass -File say.ps1 -File <utf8 text file> [-Lang ko-KR] [-Wav <out.wav>]
# output: one JSON line {"ok":true,"voice":"..."} or {"ok":false,"why":"..."}
param([string]$File, [string]$Lang = 'ko-KR', [string]$Wav = '')
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
function Out-J($o) { [Console]::Out.WriteLine(($o | ConvertTo-Json -Compress)) }
try {
  Add-Type -AssemblyName System.Speech
  $text = [IO.File]::ReadAllText($File, [Text.Encoding]::UTF8)
  $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $v = $s.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -eq $Lang } | Select-Object -First 1
  if (-not $v) { $v = $s.GetInstalledVoices() | Where-Object { $_.Enabled } | Select-Object -First 1 }
  if (-not $v) { Out-J @{ ok = $false; why = 'no-voice' }; exit 0 }
  $s.SelectVoice($v.VoiceInfo.Name); $s.Rate = 1
  if ($Wav) { $s.SetOutputToWaveFile($Wav) } else { $s.SetOutputToDefaultAudioDevice() }
  $s.Speak($text); $s.Dispose()
  Out-J @{ ok = $true; voice = $v.VoiceInfo.Name }
} catch { Out-J @{ ok = $false; why = $_.Exception.Message } }
