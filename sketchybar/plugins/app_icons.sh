#!/bin/bash

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/share/fnm/aliases/default/bin"
exec node "$HOME/.config/sketchybar/plugins/app_icons.cjs"
