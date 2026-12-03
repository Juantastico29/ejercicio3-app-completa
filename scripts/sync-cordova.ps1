$root = Split-Path -Parent $PSScriptRoot
$build = Join-Path $root 'build'
$www = Join-Path $root 'cordova\www'

if (-not (Test-Path $build)) {
  throw "No existe la carpeta build/. Ejecuta primero: npm run build"
}

if (-not (Test-Path $www)) {
  New-Item -ItemType Directory -Path $www -Force | Out-Null
}

Get-ChildItem -LiteralPath $www -Force | Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $build '*') -Destination $www -Recurse -Force

Write-Host "Build de React copiado a cordova/www correctamente."
