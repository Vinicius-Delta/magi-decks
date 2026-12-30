#!/usr/bin/env bash
# Installs the APK on a throwaway emulator, opens the app and reports what
# happened as run annotations. Fails when the app is not running afterwards.
set -uo pipefail
APK="$1"
LABEL="$2"
PKG=com.magi.decks
OUT="$(mktemp -d)"
SDK="$ANDROID_HOME"
IMAGE='system-images;android-34;default;x86_64'
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"

# Annotations are cut at about 4 KB, so long text goes out in pieces.
report() {
  local title="$1" text="$2" max="${3:-3}" i=1
  while [ -n "$text" ] && [ "$i" -le "$max" ]; do
    local part="${text:0:3800}"
    text="${text:3800}"
    part="${part//'%'/'%25'}"
    part="${part//$'\r'/'%0D'}"
    part="${part//$'\n'/'%0A'}"
    echo "::notice title=$LABEL $title $i::$part"
    i=$((i + 1))
  done
}

# The Gradle build leaves the runner too full for an emulator. These are
# preinstalled tools this job never uses, on a machine thrown away afterwards.
sudo rm -rf /usr/share/dotnet /opt/ghc /usr/local/.ghcup /opt/hostedtoolcache/CodeQL /usr/share/swift
rm -rf GapAssessment/android/app/build/intermediates GapAssessment/android/app/.cxx
df -h / | tail -1

echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm

"$SDK/cmdline-tools/latest/bin/sdkmanager" --install emulator platform-tools "$IMAGE" >/dev/null || exit 2
echo no | "$SDK/cmdline-tools/latest/bin/avdmanager" create avd -n smoke -k "$IMAGE" -d pixel_5 --force >/dev/null || exit 2
echo 'disk.dataPartition.size=2G' >>"$ANDROID_AVD_HOME/smoke.avd/config.ini"
"$SDK/emulator/emulator" -avd smoke -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect >"$OUT/emulator.log" 2>&1 &
ADB="$SDK/platform-tools/adb"
timeout 300 "$ADB" wait-for-device || { report emulator "$(tail -c 3000 "$OUT/emulator.log")" 1; exit 2; }
for _ in $(seq 1 120); do
  [ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ] && break
  sleep 3
done
sleep 10

# Same size as a common current phone.
"$ADB" shell wm size 1080x2400
"$ADB" shell wm density 420
"$ADB" install "$APK" || exit 2
"$ADB" logcat -c
"$ADB" shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null
sleep 30

PID="$("$ADB" shell pidof "$PKG" | tr -d '\r')"
CRASH="$("$ADB" logcat -d -b crash)"
JS="$("$ADB" logcat -d -s ReactNativeJS:V ReactNative:E AndroidRuntime:E | tail -c 3500)"
"$ADB" shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
"$ADB" shell cat /sdcard/ui.xml >"$OUT/ui.xml" 2>/dev/null
TEXTS="$(grep -oE '(text|content-desc)="[^"]+"' "$OUT/ui.xml" | head -40)"

report result "pid=${PID:-none} crash_lines=$(printf '%s' "$CRASH" | grep -c .)" 1
report screen-text "${TEXTS:-none}" 1
report crash "${CRASH:0:11000}" 3
report log "${JS:-none}" 1

if [ -z "$PID" ] || [ -n "$(printf '%s' "$CRASH" | grep "$PKG")" ]; then
  echo "::error title=$LABEL::The app did not stay open."
  exit 1
fi

# Skip the tutorial and look at Home.
read -r X Y < <(python3 .github/scripts/ui.py center "$OUT/ui.xml" "Pular tutorial" "Skip tutorial")
[ -n "${X:-}" ] || { echo "::error title=$LABEL::No skip button on the first screen."; exit 1; }
"$ADB" shell input tap "$X" "$Y"
sleep 12
"$ADB" shell uiautomator dump /sdcard/home.xml >/dev/null 2>&1
"$ADB" shell cat /sdcard/home.xml >"$OUT/home.xml"
"$ADB" exec-out screencap -p >"$OUT/home.png"
convert "$OUT/home.png" -resize 360x -quality 45 "$RUNNER_TEMP/home.jpg"
report home-nodes "$(python3 .github/scripts/ui.py list "$OUT/home.xml")" 2
# The icon as the launcher draws it, cut out of the app drawer.
"$ADB" shell input keyevent KEYCODE_HOME
sleep 3
"$ADB" shell input swipe 540 1900 540 400 250
sleep 4
"$ADB" shell uiautomator dump /sdcard/drawer.xml >/dev/null 2>&1
"$ADB" shell cat /sdcard/drawer.xml >"$OUT/drawer.xml"
read -r IX IY < <(python3 .github/scripts/ui.py center "$OUT/drawer.xml" "MAGI Decks")
if [ -n "${IX:-}" ]; then
  "$ADB" exec-out screencap -p >"$OUT/drawer.png"
  convert "$OUT/drawer.png" -crop "300x300+$((IX > 150 ? IX - 150 : 0))+$((IY > 200 ? IY - 200 : 0))" -quality 70 "$RUNNER_TEMP/icon.jpg"
fi

python3 .github/scripts/ui.py check "$OUT/home.xml" || { echo "::error title=$LABEL::Home does not show the three decks in place."; exit 1; }
