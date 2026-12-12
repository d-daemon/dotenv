#!/bin/bash

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/share/mise/installs/node/latest/bin"
exec node "$CONFIG_DIR/plugins/weather.cjs"
