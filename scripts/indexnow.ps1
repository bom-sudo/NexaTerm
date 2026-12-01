<#
.SYNOPSIS
  Tells Bing, Yandex, Naver, Seznam and Yep (IndexNow) that the website pages changed, so they re-crawl
  them within hours instead of weeks. Bing's index also feeds Microsoft Copilot and ChatGPT search.
  Run it after deploying the website:   powershell -File scripts\indexnow.ps1
  Google does not use IndexNow; for Google use Search Console (see docs/SEO_AIO.md).
#>
param(
  # Optional: submit only these URLs instead of everything in the sitemap.
  [string[]]$Urls
)
$ErrorActionPreference = "Stop"
$web = Join-Path (Split-Path -Parent $PSScriptRoot) "website"
$keyFile = Get-ChildItem $web -Filter "*.txt" | Where-Object { $_.BaseName -match '^[0-9a-f]{32}$' } | Select-Object -First 1
if (-not $keyFile) { throw "IndexNow key file (32 hex characters .txt) not found in website\" }
$key = (Get-Content $keyFile.FullName -Raw).Trim()
$site = "https://nexaterm.pages.dev"

# Every <loc> in the sitemap.
if ($Urls) {
  $urls = @($Urls | ForEach-Object { $_ -split "," } | Where-Object { $_ })
} else {
  [xml]$map = Get-Content (Join-Path $web "sitemap.xml") -Raw -Encoding UTF8
  $urls = @($map.urlset.url | ForEach-Object { $_.loc })
}

$body = @{
  host        = "nexaterm.pages.dev"
  key         = $key
  keyLocation = "$site/$($keyFile.Name)"
  urlList     = $urls
} | ConvertTo-Json

$r = Invoke-WebRequest -Uri "https://api.indexnow.org/indexnow" -Method Post -Body $body -ContentType "application/json; charset=utf-8" -UseBasicParsing
Write-Host "IndexNow answered HTTP $($r.StatusCode) for $($urls.Count) URLs (200 or 202 = accepted)."
