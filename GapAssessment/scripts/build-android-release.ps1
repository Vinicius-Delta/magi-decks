param(
  [switch]$SkipReleaseCheck
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

$javaHome = 'C:\Program Files\Android\Android Studio\jbr'
$androidSdk = 'C:\Android\Sdk'
$gradleUserHome = 'C:\tmp\gradle-home'
$ndkVersion = '27.1.12297006'
$apkPath = Join-Path $projectRoot 'android\app\build\outputs\apk\release\app-release.apk'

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

$gradleArgs = @('-p', 'android', 'assembleRelease')

Write-Host 'Building Android release APK...'
$env:NODE_ENV = 'production'
& .\android\gradlew.bat @gradleArgs
if ($LASTEXITCODE -ne 0) {
  throw "Gradle build failed with exit code $LASTEXITCODE."
}

if (Test-Path $apkPath) {
  Write-Host "APK generated at: $apkPath"
} else {
  Write-Warning "Build finished but APK was not found at: $apkPath"
}
