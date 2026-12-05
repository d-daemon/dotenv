#!/bin/bash

if ! track=$(osascript \
  -e 'if application "Spotify" is running then' \
  -e 'tell application "Spotify"' \
  -e 'if player state is playing then return (artist of current track) & " — " & (name of current track)' \
  -e 'end tell' \
  -e 'end if'); then
  sketchybar --set "$NAME" drawing=on label="Spotify unavailable"
  exit 1
fi

if [ -n "$track" ]; then
  sketchybar --set "$NAME" drawing=on label="$track"
else
  sketchybar --set "$NAME" drawing=off
fi
