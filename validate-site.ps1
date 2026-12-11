param(
  [string]$GeneratedRoot
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$failed = $false
$files = Get-ChildItem -LiteralPath $root -File -Filter "*.html"

Write-Host "Validando $($files.Count) paginas HTML de origen..."

foreach ($file in $files) {
  $text = Get-Content -LiteralPath $file.FullName -Raw

  foreach ($match in [regex]::Matches($text, '(?i)(?:href|src)=["\x27]([^"#]+)')) {
    $reference = $match.Groups[1].Value
    if ($reference -match '\{\{') {
      continue
    }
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

if ($GeneratedRoot) {
  if (-not (Test-Path -LiteralPath $GeneratedRoot -PathType Container)) {
    throw "No existe la carpeta generada '$GeneratedRoot'."
  }

  $generatedFiles = Get-ChildItem -LiteralPath $GeneratedRoot -File -Filter "*.html" -Recurse
  Write-Host "Validando enlaces en $($generatedFiles.Count) paginas HTML generadas..."

  foreach ($file in $generatedFiles) {
    $text = Get-Content -LiteralPath $file.FullName -Raw

    foreach ($match in [regex]::Matches($text, '(?i)(?:href|src)=["\x27]([^"\x27]+)["\x27]')) {
      $reference = [System.Net.WebUtility]::HtmlDecode($match.Groups[1].Value)
      if ($reference -match '^(?:https?:|//|mailto:|tel:|javascript:)') {
        continue
      }

      $pathPart = $reference -replace '[?#].*$', ''
      $fragment = $null
      if ($reference -match '#([^?]*)') {
        $fragment = [System.Uri]::UnescapeDataString($Matches[1])
      }

      if ([string]::IsNullOrWhiteSpace($pathPart)) {
        $target = $file.FullName
      } elseif ($pathPart.StartsWith('/')) {
        $relativePath = $pathPart.TrimStart('/').Replace('/', '\')
        if ([string]::IsNullOrWhiteSpace($relativePath)) {
          $relativePath = 'index.html'
        }
        $target = Join-Path $GeneratedRoot $relativePath
      } else {
        $relativePath = [System.Uri]::UnescapeDataString($pathPart).Replace('/', '\')
        $target = Join-Path $file.DirectoryName $relativePath
      }

      if (Test-Path -LiteralPath $target -PathType Container) {
        $target = Join-Path $target 'index.html'
      }

      if (-not (Test-Path -LiteralPath $target -PathType Leaf)) {
        Write-Warning "$($file.FullName): destino inexistente '$reference'"
        $failed = $true
        continue
      }

      if ($fragment) {
        $targetText = Get-Content -LiteralPath $target -Raw
        $fragmentPattern = '(?i)(?:id|name)\s*=\s*["\x27]' + [regex]::Escape($fragment) + '["\x27]'
        if ($targetText -notmatch $fragmentPattern) {
          Write-Warning "$($file.FullName): fragmento inexistente '$reference'"
          $failed = $true
        }
      }
    }
  }
}

if ($failed) {
  throw "La validacion encontro errores."
}

Write-Host "Validacion completada sin errores."
