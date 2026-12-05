# ==============================================================================
# 1. ENVIRONMENT & PATH CONFIGURATION
# ==============================================================================
# Homebrew & System Binaries
export PATH="/opt/homebrew/opt/curl/bin:$PATH"
export PATH="/opt/homebrew/opt/unzip/bin:$PATH"
export PATH="/opt/homebrew/opt/make/libexec/gnubin:$PATH"
export PATH="/opt/homebrew/opt/rustup/bin:$PATH"
export PATH="/opt/homebrew/share/google-cloud-sdk/bin:$PATH"

# User & Node Binaries
export PATH="$PATH:$HOME/.local/bin"
export NVM_DIR="$HOME/.nvm"
[ -s "$(brew --prefix nvm)/nvm.sh" ] && \. "$(brew --prefix nvm)/nvm.sh" # This loads nvm
[ -s "$(brew --prefix nvm)/etc/bash_completion.d/nvm" ] && \. "$(brew --prefix nvm)/etc/bash_completion.d/nvm" # This loads nvm bash_completion
export PATH="$PATH:$(npm config get prefix)/bin"

# Compiler & Build Flags
export LDFLAGS="-L/opt/homebrew/opt/curl/lib"
export CPPFLAGS="-I/opt/homebrew/opt/curl/include"
export PKG_CONFIG_PATH="/opt/homebrew/opt/curl/lib/pkgconfig"
export STARSHIP_CONFIG="/Users/cusco/.config/starship/starship.toml"
export WEZTERM_CONFIG_FILE="/Users/cusco/.config/wezterm/.wezterm.lua"

# ==============================================================================
# 2. ZSH COMPLETIONS & INITIALIZATION
# ==============================================================================
# Register custom fpaths before running compinit
fpath=($HOME/.docker/completions $fpath)

autoload -Uz compinit
compinit

# ==============================================================================
# 3. INTERACTIVE TOOLS & SHELL INTEGRATIONS
# ==============================================================================
# Prompt (Starship)
eval "$(starship init zsh)"

# Python (pyenv)
eval "$(pyenv init --path)"
eval "$(pyenv init -)"
eval "$(pyenv virtualenv-init -)"

# Node (fnm)
eval "$(fnm env --use-on-cd)"

# Other CLI Tools
# eval "$(hermes completion zsh)"
source <(fzf --zsh)

# Plugins
[[ -f /opt/homebrew/share/zsh-autosuggestions/zsh-autosuggestions.zsh ]] && \
  source /opt/homebrew/share/zsh-autosuggestions/zsh-autosuggestions.zsh

# ==============================================================================
# 4. ALIASES
# ==============================================================================
# Navigation & File Listing

alias ll="ls -la"
alias ..="cd .."
alias ...="cd ../.."

# Tools
alias dbtf="$HOME/.local/bin/dbt"

# Added by dbt Fusion extension (ensure dbt binary dir on PATH)
if [[ ":$PATH:" != *":/Users/cusco/.local/bin:"* ]]; then
  export PATH=/Users/cusco/.local/bin:"$PATH"
fi

export PATH="$HOME/.local/bin:$PATH"
