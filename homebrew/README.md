# Homebrew

Export the `Brewfile`

```sh
brew bundle dump --file=~/Desktop/GitHub/dotenv/Brewfile --force
```

## Create a symlink to the Brewfile

```sh
ln -s "$HOME/Desktop/GitHub/dotenv/Brewfile" \
  "$HOME/Desktop/GitHub/dotenv/homebrew/Brewfile"
```
