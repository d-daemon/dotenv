# WezTerm

![WezTerm](https://img.shields.io/badge/WezTerm-%234E49EE.svg?style=flat&logo=wezterm&logoColor=white)

WezTerm looks for `~/.wezterm.lua` on macOS. From the repository root, create a symlink to the configuration file:

```sh
ln -sfn ~/Desktop/GitHub/dotfile/wezterm  \
  ~/.config/wezterm
```

Alternatively, set the `WEZTERM_CONFIG_FILE` environment variable to point to the configuration file:

```sh
export WEZTERM_CONFIG_FILE="/path/to/wezterm/.wezterm.lua"
```
