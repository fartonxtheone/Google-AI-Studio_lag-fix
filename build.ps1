$ErrorActionPreference = "Stop"

$manifest = Get-Content -Raw -Path "src\manifest.json" | ConvertFrom-Json
$version = $manifest.version
$slug = "ai-studio-lag-fix"

if (Test-Path "dist") { Remove-Item -Recurse -Force "dist" }
New-Item -ItemType Directory -Path "dist" | Out-Null

# 1. Build Chromium package (.zip)
$zipPath = "dist\$slug-v$version-chromium.zip"
Compress-Archive -Path "src\*" -DestinationPath $zipPath

# 2. Build Gecko package for Firefox / Waterfox / Android (.xpi)
$xpiPath = "dist\$slug-v$version-gecko.xpi"
Copy-Item -Path $zipPath -Destination $xpiPath

# 3. Build universal Userscript for iOS Safari & other browsers (.user.js)
$css = (Get-Content -Raw -Path "src\styles.css") -replace '`', '\`'
$js = Get-Content -Raw -Path "src\content.js"
$userJsPath = "dist\$slug.user.js"

$userScriptHeader = @"
// ==UserScript==
// @name         $($manifest.name)
// @namespace    https://github.com/fartonxtheone/Google-AI-Studio_lag-fix
// @version      $version
// @description  $($manifest.description)
// @match        https://aistudio.google.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function() {
  const style = document.createElement('style');
  style.textContent = ``$css``;
  document.head.appendChild(style);
})();

"@

Set-Content -Path $userJsPath -Value ($userScriptHeader + $js) -Encoding UTF8

Write-Host "Build completed! Artifacts in dist/:" -ForegroundColor Green
Get-ChildItem "dist" | Select-Object Name, Length