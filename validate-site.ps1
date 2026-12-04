$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$failed = $false
$files = Get-ChildItem -LiteralPath $root -File -Filter "*.html"

Write-Host "Validando $($files.Count) paginas HTML..."

foreach ($file in $files) {
  $text = Get-Content -LiteralPath $file.FullName -Raw

  foreach ($match in [regex]::Matches($text, '(?i)(?:href|src)=["\x27]([^"#]+)')) {
    $reference = $match.Groups[1].Value
    if ($reference -match '^(?:https?:|//|mailto:|tel:|javascript:)') {
      continue
    }
    if ($reference -match '^[#/]') {
      continue
    }

    $target = Join-Path $file.DirectoryName $reference
    if (-not (Test-Path -LiteralPath $target)) {
      Write-Warning "$($file.Name): recurso inexistente '$reference'"
      $failed = $true
    }
  }

  if ($text -match 'santifreijo\.github\.io/zaike-zen') {
    Write-Warning "$($file.Name): contiene una URL canonica obsoleta"
    $failed = $true
  }
}

if ($failed) {
  throw "La validacion encontro errores."
}

Write-Host "Validacion completada sin errores."
