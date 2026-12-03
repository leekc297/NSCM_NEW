# 2026-12-02 VMO jarvis voice: one utterance -> text (Windows.Media.SpeechRecognition, Windows PowerShell 5.1)
# usage: powershell.exe -NoProfile -ExecutionPolicy Bypass -File listen.ps1 [-Lang ko-KR] [-Probe] [-Sec 8]
# output: one JSON line {"ok":true,"text":"..."} or {"ok":false,"why":"..."}  (ASCII only file: PS 5.1 reads non-BOM files as ANSI)
param([string]$Lang = 'ko-KR', [switch]$Probe, [int]$Sec = 8)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
function Out-J($o) { [Console]::Out.WriteLine(($o | ConvertTo-Json -Compress)) }
try {
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  $null = [Windows.Media.SpeechRecognition.SpeechRecognizer, Windows.Media.SpeechRecognition, ContentType = WindowsRuntime]
  $null = [Windows.Globalization.Language, Windows.Globalization, ContentType = WindowsRuntime]
  $asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
  function Wait-Op($op, [Type]$t, [int]$ms) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); if (-not $task.Wait($ms)) { throw 'timeout' }; $task.Result }
  $langs = @([Windows.Media.SpeechRecognition.SpeechRecognizer]::SupportedTopicLanguages | ForEach-Object { $_.LanguageTag })
  $sys = [Windows.Media.SpeechRecognition.SpeechRecognizer]::SystemSpeechLanguage
  if ($Probe) { Out-J @{ ok = ($langs.Count -gt 0); langs = $langs; system = $(if ($sys) { $sys.LanguageTag } else { '' }) }; exit 0 }
  if ($langs.Count -eq 0) { Out-J @{ ok = $false; why = 'no-language'; langs = @() }; exit 0 }
  $pick = $langs | Where-Object { $_ -eq $Lang } | Select-Object -First 1
  if (-not $pick) { $pick = $langs | Where-Object { $_ -like ($Lang.Split('-')[0] + '*') } | Select-Object -First 1 }
  if (-not $pick) { Out-J @{ ok = $false; why = 'no-language'; langs = $langs }; exit 0 }
  $rec = New-Object Windows.Media.SpeechRecognition.SpeechRecognizer -ArgumentList (New-Object Windows.Globalization.Language -ArgumentList $pick)
  $rec.Timeouts.InitialSilenceTimeout = [TimeSpan]::FromSeconds([Math]::Max(2, $Sec - 2))
  $rec.Timeouts.EndSilenceTimeout = [TimeSpan]::FromMilliseconds(900)
  $c = Wait-Op ($rec.CompileConstraintsAsync()) ([Windows.Media.SpeechRecognition.SpeechRecognitionCompilationResult]) 15000
  if ($c.Status -ne 'Success') { Out-J @{ ok = $false; why = ('compile-' + $c.Status) }; exit 0 }
  $r = Wait-Op ($rec.RecognizeAsync()) ([Windows.Media.SpeechRecognition.SpeechRecognitionResult]) (($Sec + 4) * 1000)
  Out-J @{ ok = ($r.Status -eq 'Success' -and [bool]$r.Text); text = [string]$r.Text; status = [string]$r.Status; lang = $pick }
} catch {
  $m = $_.Exception.Message; if ($_.Exception.InnerException) { $m = $_.Exception.InnerException.Message }
  if ($m -match '0x80045509|privacy') { $m = 'privacy: ' + $m }
  Out-J @{ ok = $false; why = $m }
}
