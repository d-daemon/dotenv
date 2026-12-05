#!/bin/bash

case "$1" in
  popup)
    sketchybar --set volume popup.drawing=toggle
    ;;
  mute)
    osascript -e 'set volume output muted not (output muted of (get volume settings))' || exit 1
    bash "$CONFIG_DIR/plugins/volume.sh"
    ;;
  level)
    case "$PERCENTAGE" in
      ''|*[!0-9]*) echo "volume: invalid slider percentage" >&2; exit 1 ;;
    esac
    if [ "$PERCENTAGE" -gt 100 ]; then
      echo "volume: slider percentage exceeds 100" >&2
      exit 1
    fi
    osascript -e "set volume output volume $PERCENTAGE" -e 'set volume output muted false' || exit 1
    bash "$CONFIG_DIR/plugins/volume.sh"
    ;;
  *)
    echo "volume: unknown control" >&2
    exit 1
    ;;
esac
