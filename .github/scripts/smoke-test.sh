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

# Screen helpers: dump the view tree, take a picture, tap a labelled node.
dump() {
  "$ADB" shell uiautomator dump "/sdcard/$1.xml" >/dev/null 2>&1
  "$ADB" shell cat "/sdcard/$1.xml" >"$OUT/$1.xml"
}
shot() { "$ADB" exec-out screencap -p >"$OUT/$1.png"; }
tap() {
  local screen="$1" x="" y=""
  shift
  read -r x y < <(python3 .github/scripts/ui.py center "$OUT/$screen.xml" "$@")
  [ -n "$x" ] || { echo "::error title=$LABEL::No '$1' button on $screen."; exit 1; }
  "$ADB" shell input tap "$x" "$y"
}

# Walk the three tutorial steps, then look at Home.
cp "$OUT/ui.xml" "$OUT/step1.xml"
shot step1
tap step1 "Próximo" "Next"
sleep 5
dump step2
shot step2
tap step2 "Próximo" "Next"
sleep 5
dump step3
shot step3
convert "$OUT/step1.png" "$OUT/step2.png" "$OUT/step3.png" -resize 170x +append -quality 30 "$RUNNER_TEMP/tutorial.jpg"
tap step3 "Abrir diagnóstico" "Open diagnostic"
sleep 12
"$ADB" shell uiautomator dump /sdcard/home.xml >/dev/null 2>&1
"$ADB" shell cat /sdcard/home.xml >"$OUT/home.xml"
"$ADB" exec-out screencap -p >"$OUT/home.png"
convert "$OUT/home.png" -resize 300x -quality 40 "$RUNNER_TEMP/home.jpg"
report home-nodes "$(python3 .github/scripts/ui.py list "$OUT/home.xml")" 1
# Close-ups of three top left corners (deck card, button, selected tab), to see
# the highlight at full size.
corner() {
  local x="" y=""
  read -r x y < <(python3 .github/scripts/ui.py corner "$OUT/$1.xml" "${@:3}")
  convert "$OUT/$1.png" -crop "170x100+${x:-0}+${y:-0}" +repage "$OUT/$2.png"
}
corner home close-card "Começar deck Currículo" "Start deck Resume"
corner step1 close-button "Pular tutorial" "Skip tutorial"
corner home close-tab "Avaliar" "Evaluate"
convert "$OUT/close-card.png" "$OUT/close-button.png" "$OUT/close-tab.png" +append -resize 900x -quality 55 "$RUNNER_TEMP/detail.jpg"

python3 .github/scripts/ui.py check "$OUT/home.xml" || { echo "::error title=$LABEL::Home does not show the three decks in place."; exit 1; }

# The side menu shows the version that was built.
tap home "Abrir menu" "Open menu"
sleep 5
"$ADB" shell uiautomator dump /sdcard/menu.xml >/dev/null 2>&1
"$ADB" shell cat /sdcard/menu.xml >"$OUT/menu.xml"
"$ADB" exec-out screencap -p >"$OUT/menu.png"
convert "$OUT/menu.png" -crop 900x500+0+1700 -resize 450x -quality 45 "$RUNNER_TEMP/menu.jpg"
report menu-nodes "$(python3 .github/scripts/ui.py list "$OUT/menu.xml" | tail -8)" 1
grep -qF "$APP_VERSION" "$OUT/menu.xml" || { echo "::error title=$LABEL::The menu does not show version $APP_VERSION."; exit 1; }

# Start over on Home: the tutorial is already seen.
"$ADB" shell am force-stop "$PKG"
"$ADB" shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null
sleep 15
dump home

# Focus Lens before any deck is finished.
tap home "Foco" "Focus Lens"
sleep 6
dump locked
shot locked
tap locked "Voltar ao início" "Back to home"
sleep 6
dump home

# Answer the first deck (4 points to improve, 8 fine) and look at Review.
tap home "Começar deck Currículo" "Start deck Resume"
sleep 10
dump card
for n in 1 2 3 4; do
  tap card "Responder precisa melhorar" "Answer needs work" "Preciso melhorar" "Needs work"
  sleep 3
done
for n in 1 2 3 4 5 6 7 8; do
  tap card "Responder está claro" "Answer got it" "Confirmar" "Confirm"
  sleep 3
done
sleep 10
dump review
shot review
report review-nodes "$(python3 .github/scripts/ui.py list "$OUT/review.xml")" 1
tap review "Próximo ponto" "Next point"
sleep 4
dump review2
shot review2
tap review2 "Refazer deck"  "Retake deck"
sleep 4
dump retake
shot retake
convert "$OUT/review.png" "$OUT/review2.png" "$OUT/retake.png" -resize 180x +append -quality 32 "$RUNNER_TEMP/review.jpg"
grep -qE "1 (de|of) 4" "$OUT/review.xml" || { echo "::error title=$LABEL::Review did not show the four points."; exit 1; }
grep -qE "2 (de|of) 4" "$OUT/review2.xml" || { echo "::error title=$LABEL::The Review arrow did not move to the next point."; exit 1; }
tap retake "Cancelar refazer avaliação" "Cancel retake" "Cancelar" "Cancel"
sleep 3
dump after
tap after "Concluir" "Done"
sleep 8
shot home2
convert "$OUT/review.png" "$OUT/review2.png" "$OUT/retake.png" "$OUT/home2.png" -resize 180x +append -quality 32 "$RUNNER_TEMP/review.jpg"

# Focus Lens with a finished deck: facedown card, open card, completion.
tap home "Foco" "Focus Lens"
sleep 8
# The facedown card moves all the time, so the view tree can't be read: tap its middle.
shot prereveal
"$ADB" shell input tap 540 1150
sleep 7
dump focus
shot focus
tap focus "Concluído" "Completed"
sleep 1
shot completion
convert "$OUT/locked.png" "$OUT/prereveal.png" "$OUT/focus.png" "$OUT/completion.png" -resize 180x +append -quality 32 "$RUNNER_TEMP/focus.jpg"
grep -qE "Como fazer|How to do it" "$OUT/focus.xml" || { echo "::error title=$LABEL::The facedown card did not open."; exit 1; }
