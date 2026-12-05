#!/bin/sh

if [ "$SENDER" = "front_app_switched" ]; then
  app="$INFO"
else
  app="$(aerospace list-windows --focused --format '%{app-name}')" || exit 1
fi

sketchybar --set "$NAME" label="$app"
