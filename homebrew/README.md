# Homebrew

Export the `Brewfile`

```sh
brew bundle dump --file=~/Desktop/GitHub/dotfile/Brewfile --force
```

## Create a symlink to the Brewfile

```sh
ln -sfn "$HOME/Desktop/GitHub/dotfile/Brewfile" \
  "$HOME/Desktop/GitHub/dotfile/homebrew/Brewfile"
```
