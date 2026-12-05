#!/bin/sh

if [ "$SENDER" = "mouse.exited.global" ]; then
  sketchybar --set volume popup.drawing=off
  exit $?
fi

settings="$(osascript \
  -e 'set v to get volume settings' \
  -e 'return (output volume of v as text) & "|" & (output muted of v as text)')" || exit 1
volume="${settings%%|*}"
muted="${settings#*|}"

case "$volume" in
  ''|*[!0-9]*) echo "volume: invalid output volume" >&2; exit 1 ;;
esac
if [ "$muted" = "true" ]; then
  icon="󰖁"
  label="Muted"
else
  case "$volume" in
    [6-9][0-9]|100) icon="󰕾" ;;
    [3-5][0-9]) icon="󰖀" ;;
    [1-9]|[1-2][0-9]) icon="󰕿" ;;
    *) icon="󰖁" ;;
  esac
  label="$volume%"
fi

sketchybar --set volume icon="$icon" label="$label" \
  --set volume.level slider.percentage="$volume"
