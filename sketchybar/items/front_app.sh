#!/bin/bash

sketchybar --add item front_app left \
  --set front_app \
    icon="󰀫" \
    icon.drawing=true \
    label.font="Hack Nerd Font:Bold:12.0" \
    label.color="$MUTED_COLOR" \
    label.max_chars=28 \
    display=active \
    script="$PLUGIN_DIR/front_app.sh" \
    click_script="open -a 'Mission Control'" \
  --subscribe front_app front_app_switched
