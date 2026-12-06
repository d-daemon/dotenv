#!/bin/bash

case "$1" in
  full)
    sketchybar --bar margin=0 y_offset=0 corner_radius=0 shadow=off
    ;;
  floating)
    sketchybar --bar margin=10 y_offset=4 corner_radius=12 shadow=off
    ;;
  *)
    echo "Usage: bash bar_style.sh {full|floating}" >&2
    exit 1
    ;;
esac
