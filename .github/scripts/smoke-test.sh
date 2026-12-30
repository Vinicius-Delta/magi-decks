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

# Motion is checked on recordings, turned into strips of frames.
record_start() {
  "$ADB" shell "screenrecord --bit-rate 8000000 --time-limit 30 /sdcard/$1.mp4" &
  RECORDER=$!
  sleep 1
}
record_stop() {
  "$ADB" shell pkill -INT screenrecord
  wait "$RECORDER" 2>/dev/null
  sleep 2
  "$ADB" pull "/sdcard/$1.mp4" "$OUT/$1.mp4" >/dev/null
}
# strip NAME WIDTH FILTER [COUNT] [tail]: COUNT frames, six to a row, spread over what the
# filter keeps. With "tail", the last COUNT frames one after the other instead.
strip() {
  local name="$1" width="$2" filter="$3" count="${4:-12}" mode="${5:-spread}" total=0 i=0 pick=0
  mkdir -p "$OUT/$name" "$OUT/$name-pick"
  ffmpeg -loglevel error -i "$OUT/$name.mp4" -vf "$filter" -vsync vfr "$OUT/$name/%05d.png"
  local frames=("$OUT/$name"/*.png)
  total=${#frames[@]}
  for i in $(seq 0 $((count - 1))); do
    if [ "$mode" = tail ]; then
      pick=$((total - count + i))
      [ "$pick" -ge 0 ] || continue
    else
      pick=$((i * (total - 1) / (count - 1)))
    fi
    cp "${frames[$pick]}" "$OUT/$name-pick/$(printf '%02d' "$i").png"
  done
  montage "$OUT/$name-pick"/*.png -tile 6x -geometry "${width}x+2+2" -quality 30 "$RUNNER_TEMP/$name.jpg"
  echo "$name: $total frames"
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
python3 .github/scripts/ui.py check "$OUT/home.xml" || { echo "::error title=$LABEL::Home does not show the three decks in place."; exit 1; }

# The side menu shows the version that was built.
tap home "Abrir menu" "Open menu"
sleep 5
"$ADB" shell uiautomator dump /sdcard/menu.xml >/dev/null 2>&1
"$ADB" shell cat /sdcard/menu.xml >"$OUT/menu.xml"
"$ADB" exec-out screencap -p >"$OUT/menu.png"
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
for n in 1 2 3 4 5 6 7; do
  tap card "Responder está claro" "Answer got it" "Confirmar" "Confirm"
  sleep 3
done
# The last answer opens Review: record its entrance.
record_start entrance
tap card "Responder está claro" "Answer got it" "Confirmar" "Confirm"
sleep 8
record_stop entrance
strip entrance 100 'trim=start=1.3,mpdecimate,format=rgb24' 24
sleep 4
dump review
shot review
report review-nodes "$(python3 .github/scripts/ui.py list "$OUT/review.xml")" 1
report review-log "$("$ADB" logcat -d -s ReactNativeJS:V ReactNative:E AndroidRuntime:E Reanimated:V | tail -c 1500)" 1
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
"$ADB" shell "screenrecord --bit-rate 8000000 --time-limit 8 /sdcard/reveal.mp4 & sleep 1.5; input tap 540 1150; wait"
"$ADB" pull /sdcard/reveal.mp4 "$OUT/reveal.mp4" >/dev/null
# The end of the reveal, frame by frame: the next screen takes its place there.
strip reveal 120 'trim=start=1.4,mpdecimate,format=rgb24' 18 tail
report vibration "$("$ADB" shell dumpsys vibrator_manager | grep -i magi | tail -4 | cut -c1-600)" 1
sleep 3
dump focus
shot focus
# The actions keep a clear gap above the bottom toggle, also on a short screen.
toggle_gap() {
  python3 - "$OUT/$1.xml" "$1" <<'PY'
import re, sys
xml = open(sys.argv[1], encoding='utf-8').read()
def boxes(*labels):
    found = []
    for node in re.findall(r'<node [^>]*>', xml):
        text = re.search(r' text="([^"]*)"', node)[1]
        desc = re.search(r' content-desc="([^"]*)"', node)[1]
        if text in labels or desc in labels:
            found.append([int(v) for v in re.findall(r'\d+', re.search(r'bounds="([^"]*)"', node)[1])])
    return found
done = boxes('Concluído', 'Completed')
toggle = boxes('Avaliar', 'Evaluate')
if not done or not toggle:
    sys.exit('toggle gap %s: buttons not found' % sys.argv[2])
gap = min(b[1] for b in toggle) - max(b[3] for b in done)
# The outer pill starts 4 dp above its destinations; 420 dpi is 2.625 px per dp.
print('%s: %.0f dp between the actions and the toggle' % (sys.argv[2], gap / 2.625 - 4.4))
sys.exit(0 if gap / 2.625 - 4.4 >= 16 else 1)
PY
}
report gap-full "$(toggle_gap focus 2>&1)" 1
toggle_gap focus >/dev/null 2>&1 || echo "::warning title=$LABEL::Check the gap between the actions and the toggle."
"$ADB" shell wm size 1080x1920
sleep 4
dump short
shot short
report gap-short "$(toggle_gap short 2>&1)" 1
toggle_gap short >/dev/null 2>&1 || echo "::warning title=$LABEL::Check the gap on a short screen."
"$ADB" shell wm size 1080x2400
sleep 4
dump focus
record_start completion
tap focus "Concluído" "Completed"
sleep 2
shot completion
sleep 4
record_stop completion
convert "$OUT/focus.png" "$OUT/short.png" "$OUT/completion.png" -resize 180x +append -quality 32 "$RUNNER_TEMP/focus.jpg"
grep -qE "Como fazer|How to do it" "$OUT/focus.xml" || { echo "::error title=$LABEL::The facedown card did not open."; exit 1; }
