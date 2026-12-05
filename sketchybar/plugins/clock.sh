#!/bin/sh

# The $NAME variable is passed from sketchybar and holds the name of
# the item invoking this script:
# https://felixkratz.github.io/SketchyBar/config/events#events-and-scripting

# sketchybar --set "$NAME" label="$(date '+%d/%m %H:%M')"

# Format: Month Day, Hour:Minute AM/PM
sketchybar --set "$NAME" label="$(date '+%b %e, %-l:%M %p')"
