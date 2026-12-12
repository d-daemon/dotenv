# Mise en place

[Documentation: Getting Started](https://mise.jdx.dev/getting-started.html)

## Sample commands

```shell
mise install package@version      # Install a specific version of a package
mise use --global package@version # Set global version for package
mise set variable=value           # Set environment variable in config
mise doctor # Audits shell activation, shims, PATH order, and config files
mise config # Lists all active config files loaded
mise env    # Prints the exact environment variables mise exports for the cwd
```

## Global Configuration

Mise global config is located at `~/.config/mise/config.toml` by default.

## Project Configuration

Mise project config is located at `./.mise/config.toml` within the project
directory by default. Below is a sample project configuration:

```toml
# mise.toml (commit to Git)
min_version = "2026.12.6"

[tools]
python = "3.15.3"
uv = "latest"
node = "26"

[env]
# Load project .env file automatically when entering the directory
_.file = ".env"

# Prepend project-local binaries to PATH
_.path = ["./node_modules/.bin", "./scripts"]

# Auto-create and activate a local .venv (for non-uv or pip-based projects)
# If using uv.lock globally with python.uv_venv_auto = "create|source", you can omit this
_.python.venv = { path = ".venv", create = true }

APP_ENV = "development"

[tasks.setup]
description = "Install project dependencies"
run = "uv sync"

[tasks.lint]
description = "Run linter and formatter checks"
run = [
  "ruff check .",
  "ruff format --check ."
]

[tasks.test]
description = "Run test suite"
depends = ["lint"]
run = "pytest"
```

## Precedence and File Hierarchy

Mise resolves configuration files in the following order of precedence:

| Precedence | Purpose                                        | File Path                    | Commit to Git?   |
| ---------- | ---------------------------------------------- | ---------------------------- | ---------------- |
| 1          | Machine-wide system defaults                   | `/etc/mise/config.toml`      | N/A              |
| 2          | Global user defaults and settings              | `~/.config/mise/config.toml` | Dotfiles repo    |
| 3          | Shared team project tools and env              | `mise.toml` or `.mise.toml`  | Yes              |
| 4          | Personal machine-specific project overrides    | `mise.local.toml`            | No  (.gitignore) |
| 5          | Environment overlays (e.g., `MISE_ENV = prod`) | `mise.<MISE_ENV>.toml`       | No               |

Settings in the project-specific configuration override those in the global configuration.
