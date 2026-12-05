#!/bin/sh

POWER="$(pmset -g batt)" || exit 1
PERCENTAGE="$(printf '%s\n' "$POWER" | sed -n 's/.*[[:space:]]\([0-9][0-9]*\)%.*/\1/p')"

if [ "$PERCENTAGE" = "" ]; then
  sketchybar --set "$NAME" drawing=off
  exit 0
fi

case "${PERCENTAGE}" in
  9[0-9]|100) ICON=""
  ;;
  [6-8][0-9]) ICON=""
  ;;
  [3-5][0-9]) ICON=""
  ;;
  [1-2][0-9]) ICON=""
  ;;
  *) ICON=""
esac

case "$POWER" in
  *"AC Power"*) ICON="" ;;
esac

# The item invoking this script (name $NAME) will get its icon and label
# updated with the current battery status
sketchybar --set "$NAME" drawing=on icon="$ICON" label="${PERCENTAGE}%"
