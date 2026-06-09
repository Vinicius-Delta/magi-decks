param(
  [switch]$SkipReleaseCheck
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Read-JsonFile {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Path
  )

  if (-not (Test-Path $Path)) {
    throw "Required JSON file not found at '$Path'."
  }

  return Get-Content -LiteralPath $Path -Raw | ConvertFrom-Json
}

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

$javaHome = 'C:\Program Files\Android\Android Studio\jbr'
$androidSdk = 'C:\Android\Sdk'
$gradleUserHome = 'C:\tmp\gradle-home'
$ndkVersion = '27.1.12297006'
$appConfigPath = Join-Path $projectRoot 'app.json'
$releaseOutputDir = Join-Path $projectRoot 'android\app\build\outputs\apk\release'
$outputMetadataPath = Join-Path $releaseOutputDir 'output-metadata.json'
$appConfig = Read-JsonFile -Path $appConfigPath

if (-not $appConfig.expo) {
  throw "Expo config not found in '$appConfigPath'."
}

$expectedApplicationId = [string]$appConfig.expo.android.package
$expectedVersionName = [string]$appConfig.expo.version
$expectedVersionCode = [int]$appConfig.expo.android.versionCode

if ([string]::IsNullOrWhiteSpace($expectedApplicationId)) {
  throw "Android package is missing from '$appConfigPath'."
}

if ([string]::IsNullOrWhiteSpace($expectedVersionName)) {
  throw "Expo version is missing from '$appConfigPath'."
}

if (-not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
  throw "Java runtime not found at '$javaHome'."
}

if (-not (Test-Path $androidSdk)) {
  throw "Android SDK not found at '$androidSdk'."
}

$env:JAVA_HOME = $javaHome
$env:ANDROID_HOME = $androidSdk
$env:ANDROID_SDK_ROOT = $androidSdk
$env:ANDROID_NDK_HOME = Join-Path $androidSdk "ndk\$ndkVersion"
$env:GRADLE_USER_HOME = $gradleUserHome
$env:PATH = "$($env:JAVA_HOME)\bin;$($env:ANDROID_HOME)\platform-tools;$($env:PATH)"

if (-not $SkipReleaseCheck) {
  Write-Host 'Running release checks...'
  $env:NODE_ENV = 'test'
  & npm run release:check
  if ($LASTEXITCODE -ne 0) {
    throw "release:check failed with exit code $LASTEXITCODE."
  }
}

Write-Host 'Syncing Android native project from app.json...'
$env:NODE_ENV = 'production'
& npx expo prebuild --platform android --no-install
if ($LASTEXITCODE -ne 0) {
  throw "expo prebuild failed with exit code $LASTEXITCODE."
}

$gradleArgs = @('-p', 'android', 'assembleRelease')
$buildStartedAtUtc = (Get-Date).ToUniversalTime()

if (Test-Path $releaseOutputDir) {
  Remove-Item -LiteralPath $releaseOutputDir -Recurse -Force
}

Write-Host 'Building Android release APK...'
& .\android\gradlew.bat @gradleArgs
if ($LASTEXITCODE -ne 0) {
  throw "Gradle build failed with exit code $LASTEXITCODE."
}

if (-not (Test-Path $outputMetadataPath)) {
  throw "Build finished but output metadata was not found at '$outputMetadataPath'."
}

$metadataLastWriteUtc = (Get-Item -LiteralPath $outputMetadataPath).LastWriteTimeUtc
if ($metadataLastWriteUtc -lt $buildStartedAtUtc) {
  throw "Output metadata at '$outputMetadataPath' was not refreshed by this build."
}

$outputMetadata = Read-JsonFile -Path $outputMetadataPath
$rawOutputFile = [string]$outputMetadata.elements[0].outputFile

if ([string]::IsNullOrWhiteSpace($rawOutputFile)) {
  throw "Gradle output metadata did not include an APK file name."
}

$rawApkPath = Join-Path $releaseOutputDir $rawOutputFile
if (-not (Test-Path $rawApkPath)) {
  throw "Build finished but the APK named in output metadata was not found at '$rawApkPath'."
}

$actualApplicationId = [string]$outputMetadata.applicationId
$actualVersionName = [string]$outputMetadata.elements[0].versionName
$actualVersionCode = [int]$outputMetadata.elements[0].versionCode
$mismatches = @()

if ($actualApplicationId -ne $expectedApplicationId) {
  $mismatches += "applicationId expected '$expectedApplicationId' but found '$actualApplicationId'"
}

if ($actualVersionName -ne $expectedVersionName) {
  $mismatches += "versionName expected '$expectedVersionName' but found '$actualVersionName'"
}

if ($actualVersionCode -ne $expectedVersionCode) {
  $mismatches += "versionCode expected '$expectedVersionCode' but found '$actualVersionCode'"
}

if ($mismatches.Count -gt 0) {
  throw "APK metadata verification failed: $($mismatches -join '; ')."
}

$handoffDir = Join-Path $projectRoot ("dist\android\{0}" -f $actualApplicationId)
$handoffFileName = "magi-decks-test-v{0}-vc{1}.apk" -f $actualVersionName, $actualVersionCode
$handoffApkPath = Join-Path $handoffDir $handoffFileName

New-Item -ItemType Directory -Force -Path $handoffDir | Out-Null
Copy-Item -LiteralPath $rawApkPath -Destination $handoffApkPath -Force

Write-Host "Raw Gradle APK: $rawApkPath"
Write-Host "Deterministic handoff APK: $handoffApkPath"
Write-Host "Verified package: $actualApplicationId"
Write-Host "Verified versionName: $actualVersionName"
Write-Host "Verified versionCode: $actualVersionCode"
Write-Host 'Signing: debug keystore (internal/test-only, not Play-ready).'
if ($SkipReleaseCheck) {
  Write-Host 'release:check skipped for local iteration.'
}
