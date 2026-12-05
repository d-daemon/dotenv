#!/bin/bash

# Choose glass or colorful, then reload SketchyBar.
THEME="${THEME:-colorful}"

export WHITE=0xffedf5f7 BAR_COLOR=0xc51a2229 ITEM_BG_COLOR=0x28ffffff
export MUTED_COLOR=0xffb5c5cc BORDER_COLOR=0x30ffffff

case "$THEME" in
  glass)
    export ACTIVE_BG_COLOR=0x8065b9c9 ACTIVE_ICON_COLOR=0xffe6fcff
    export CLOCK_COLOR="$WHITE" VOLUME_COLOR="$WHITE" BATTERY_COLOR="$WHITE"
    export SPOTIFY_COLOR="$WHITE" NETWORK_COLOR="$WHITE" WEATHER_COLOR="$WHITE" VPN_COLOR="$WHITE"
    ;;
  colorful)
    export ACTIVE_BG_COLOR=0x99795ed4 ACTIVE_ICON_COLOR=0xfffaf5ff
    export CLOCK_COLOR=0xffffc5eb VOLUME_COLOR=0xff9edbff BATTERY_COLOR=0xffffd888
    export SPOTIFY_COLOR=0xff8fe8ae NETWORK_COLOR=0xff8ee5ee WEATHER_COLOR=0xffffd888 VPN_COLOR=0xffd2b4ff
    ;;
  *)
    echo "colors.sh: unknown theme: $THEME" >&2
    return 1
    ;;
esac
