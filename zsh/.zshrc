# ==============================================================================
# HOMEBREW, PATH & ENVIRONMENT
# ==============================================================================
HISTSIZE=10000
SAVEHIST=10000
setopt SHARE_HISTORY
setopt HIST_IGNORE_DUPS
setopt AUTO_CD

if [[ -x /opt/homebrew/bin/brew ]]; then
  eval "$(/opt/homebrew/bin/brew shellenv)"
elif [[ -x /usr/local/bin/brew ]]; then
  eval "$(/usr/local/bin/brew shellenv)"
fi

typeset -U path fpath

if [[ -n "${HOMEBREW_PREFIX:-}" ]]; then
  path=(
    "$HOMEBREW_PREFIX/opt/curl/bin"
    "$HOMEBREW_PREFIX/opt/unzip/bin"
    "$HOMEBREW_PREFIX/opt/make/libexec/gnubin"
    "$HOMEBREW_PREFIX/opt/rustup/bin"
    "$HOMEBREW_PREFIX/share/google-cloud-sdk/bin"
    $path
  )
  fpath=("$HOMEBREW_PREFIX/share/zsh/site-functions" $fpath)

  export LDFLAGS="-L$HOMEBREW_PREFIX/opt/curl/lib${LDFLAGS:+ $LDFLAGS}"
  export CPPFLAGS="-I$HOMEBREW_PREFIX/opt/curl/include${CPPFLAGS:+ $CPPFLAGS}"
  export PKG_CONFIG_PATH="$HOMEBREW_PREFIX/opt/curl/lib/pkgconfig${PKG_CONFIG_PATH:+:$PKG_CONFIG_PATH}"
fi

path=("$HOME/.local/bin" $path)
[[ -d "$HOME/.docker/completions" ]] && fpath=("$HOME/.docker/completions" $fpath)

export STARSHIP_CONFIG="$HOME/.config/starship/starship.toml"
export WEZTERM_CONFIG_FILE="$HOME/.config/wezterm/wezterm.lua"
export GPG_TTY=$(tty)

if command -v uv > /dev/null 2>&1; then
  cloud_sdk_python="$(uv python find 3.14)" && export CLOUDSDK_PYTHON="$cloud_sdk_python"
fi

# ==============================================================================
# ZSH COMPLETIONS
# ==============================================================================
zstyle ':completion:*' menu select
zstyle ':completion:*' matcher-list 'm:{a-zA-Z}={A-Za-z}'

if [[ -n "${HOMEBREW_PREFIX:-}" && -r "$HOMEBREW_PREFIX/share/zsh-autocomplete/zsh-autocomplete.plugin.zsh" ]]; then
  source "$HOMEBREW_PREFIX/share/zsh-autocomplete/zsh-autocomplete.plugin.zsh"
else
  autoload -Uz compinit
  compinit
fi

# ==============================================================================
# INTERACTIVE TOOLS & SHELL INTEGRATIONS
# ==============================================================================
if command -v starship > /dev/null 2>&1; then
  eval "$(starship init zsh)"
fi

if command -v fnm > /dev/null 2>&1; then
  eval "$(fnm env --use-on-cd)"
fi

if command -v fzf > /dev/null 2>&1; then
  source <(fzf --zsh)
fi
export FZF_DEFAULT_COMMAND="fd --hidden --strip-cwd-prefix --exclude .git"
export FZF_CTRL_T_COMMAND="$FZF_DEFAULT_COMMAND"
export FZF_ALT_C_COMMAND="fd --type=d --hidden --strip-cwd-prefix --exclude .git"

_fzf_compgen_path() {
  fd --hidden --exclude .git . "$1"
}

_fzf_compgen_dir() {
  fd --type=d --hidden --exclude .git . "$1"
}

fzf_git_script="${${(%):-%x}:A:h:h}/fzf/fzf-git.sh"
[[ -r "$fzf_git_script" ]] && source "$fzf_git_script"

# FZF Theme
fg="#CBE0F0"
bg="#011628"
bg_highlight="#143652"
purple="#B388FF"
blue="#06BCE4"
cyan="#2CF9ED"

export FZF_DEFAULT_OPTS="--color=fg:${fg},bg:${bg},hl:${purple},fg+:${fg},bg+:${bg_highlight},hl+:${purple},info:${blue},prompt:${cyan},pointer:${cyan},marker:${cyan},spinner:${cyan},header:${cyan}"
export BAT_THEME=tokyonight_night

show_file_dir_preview="if [ -d {} ]; then eza --tree --color=always {} | head -200; else bat -n --color=always --line-range :500 {}; fi"

_fzf_comprun() {
  local command=$1
  shift

  case "$command" in
    cd)           fzf --preview 'eza --tree --color=always {} | head -200' "$@" ;;
    export|unset) fzf --preview "eval 'echo ${}'"         "$@" ;;
    ssh)          fzf --preview 'dig {}'                   "$@" ;;
    *)            fzf --preview "$show_file_dir_preview" "$@" ;;
  esac
}

if command -v uv > /dev/null 2>&1; then
  eval "$(uv generate-shell-completion zsh)"
fi

if command -v uvx > /dev/null 2>&1; then
  eval "$(uvx --generate-shell-completion zsh)"
fi

if command -v zoxide > /dev/null 2>&1; then
  eval "$(zoxide init zsh)"
fi

if [[ -n "${HOMEBREW_PREFIX:-}" ]]; then
  google_cloud_sdk_dir="$HOMEBREW_PREFIX/share/google-cloud-sdk"
  [[ -r "$google_cloud_sdk_dir/path.zsh.inc" ]] && source "$google_cloud_sdk_dir/path.zsh.inc"
  [[ -r "$google_cloud_sdk_dir/completion.zsh.inc" ]] && source "$google_cloud_sdk_dir/completion.zsh.inc"
fi

if [[ -n "${HOMEBREW_PREFIX:-}" && -r "$HOMEBREW_PREFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh" ]]; then
  source "$HOMEBREW_PREFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh"
fi

# ==============================================================================
# ALIASES AND PLUGINS
# ==============================================================================
# alias ll="ls -la"
# alias ls="eza --color=always --long --git --no-filesize --icons=always --no-time --no-user --no-permissions"

alias ls="eza --icons=auto --group-directories-first --hyperlink"
alias l="ls -l --header"    # Standard long list
alias la="ls -la --header"  # Long list + hidden files
alias ll="ls -l --header"   # Muscle-memory duplicate of 'l'
alias lla="ls -la --header" # Muscle-memory duplicate of 'la'

# Git-Aware Views
alias lg="ls -l --git --header"   # Long list + git status
alias lga="ls -la --git --header" # Long list + hidden + git status

# Tree Views (capped at 2 levels by default)
alias lt="ls -T --level=2"                      # Quick directory tree
alias lta="ls -aT --level=2"                    # Tree + hidden files
alias lgt="ls -l --git -T --level=2 --header"   # Your original command (capped)
alias lgta="ls -la --git -T --level=2 --header" # Full tree + git + hidden
alias lgtf="ls -l --git -T --header"            # Uncapped full-depth tree

alias ..="cd .."
alias ...="cd ../.."
alias ports='lsof -i -P | grep LISTEN'
alias neofetch="fastfetch"
alias dbtf="$HOME/.local/bin/dbt"
alias cls="clear"

source "$HOME/Desktop/GitHub/dotfile/zsh/plugins/clipboard.plugin.zsh"
source "$HOME/Desktop/GitHub/dotfile/zsh/plugins/copyfile.plugin.zsh"
source "$HOME/Desktop/GitHub/dotfile/zsh/plugins/copypath.plugin.zsh"
source "$HOME/Desktop/GitHub/dotfile/zsh/plugins/extract.plugin.zsh"
source "$HOME/Desktop/GitHub/dotfile/zsh/plugins/mkcd.plugin.zsh"
