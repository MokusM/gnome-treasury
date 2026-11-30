#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
RAW=frames/raw
OUT=app/assets/img
mkdir -p "$OUT"

webp() {
  ffmpeg -v error -y -i "$1" -vf "$2" -c:v libwebp -quality "${4:-82}" -compression_level 6 "$3"
}

bbox() {
  ffmpeg -v info -i "$1" -vf "${2:-null},alphaextract,bbox=min_val=24" -f null - 2>&1 | grep -o "x1:[0-9]* x2:[0-9]* y1:[0-9]* y2:[0-9]*" | tail -1 | sed 's/[a-z0-9]*://g'
}

crop_fit() {
  read x1 x2 y1 y2 < <(bbox "$1" "$4")
  local pre="${4:-null}"
  webp "$1" "$pre,crop=$((x2-x1+1)):$((y2-y1+1)):$x1:$y1,scale=$3:-1:flags=lanczos" "$2" "${5:-84}"
}

webp $RAW/background.png "scale=1920:-1:flags=lanczos,crop=1920:1080" $OUT/background.webp 80
webp $RAW/background.png "scale=1280:-1:flags=lanczos,crop=1280:720" $OUT/background-small.webp 78

webp $RAW/chest-closed.png "crop=1024:920:0:0,scale=560:-1:flags=lanczos" $OUT/chest-closed.webp 86
for f in open empty; do
  webp $RAW/chest-$f.png "scale=1038:1038:flags=lanczos,pad=1100:1100:0:0:color=0x00000000,crop=1024:920:7:4,scale=560:-1:flags=lanczos" $OUT/chest-$f.webp 86
done

crop_fit $RAW/niche.png $OUT/niche.webp 300
crop_fit $RAW/troll.png $OUT/troll.webp 420
crop_fit $RAW/panel.png $OUT/panel.webp 460
crop_fit $RAW/button.png $OUT/button.webp 560
crop_fit $RAW/bubble.png $OUT/bubble.webp 600

RIG=frames/rig
webp $RIG/body.png "null" $OUT/dwarf-body.webp 86
webp $RIG/staff.png "null" $OUT/dwarf-staff.webp 88
webp $RIG/hand.png "null" $OUT/dwarf-hand.webp 90
webp $RAW/dwarf-blink.png "crop=150:70:270:112,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*clip((1-hypot((X-75)/75,(Y-35)/35))*3,0,1)'" $OUT/dwarf-blink.webp 90

names_icons=(key coins coin emerald ruby sapphire)
names_artifacts=(crown amulet goblet ring dagger stone)
for sheet in icons artifacts; do
  eval "names=(\"\${names_$sheet[@]}\")"
  for i in 0 1 2 3 4 5; do
    cx=$(( (i % 3) * 341 ))
    cy=$(( (i / 3) * 344 ))
    crop_fit $RAW/$sheet.png $OUT/${names[$i]}.webp 160 "crop=341:344:$cx:$cy" 88
  done
done

ls -la $OUT
