<p align="center"><img src="docs/icon.svg" width="112" alt="find-hart icon"></p>

# find-hart

A small Linux desktop app that searches the artifacts of one or more
[hart](https://github.com/javimosch/machin-hart) instances from one window. It
is a sidecar to hart: hart hosts the pages, find-hart helps you find them again.

**[Website](https://javimosch.github.io/find-hart/)** · early software, used
daily on one machine only (Ubuntu 22.04, GNOME on X11).

![Searching two instances (demo data)](docs/search.png)

## Install

Linux x86_64, Ubuntu 22.04 or newer.

    sudo apt install ripgrep libwebkit2gtk-4.1-0 libgtk-3-0 libsqlite3-0 libssl3
    curl -fsSL https://github.com/javimosch/find-hart/releases/latest/download/get.sh | sh

The script needs no sudo. It checks the archive against `SHA256SUMS`, installs
`~/.local/bin/find-hart`, and adds a menu entry and a desktop icon. Its exit
codes: 0 installed, 2 unsupported platform, 3 checksum mismatch, 4 missing
packages.

To build from source you need [`machin`](https://github.com/javimosch/machin),
[`zig`](https://ziglang.org), `rg`, `libwebkit2gtk-4.1-dev`, `libsqlite3-dev`
and `libssl-dev`, then `./install.sh`.

## Instances and credentials

`https://hart.intrane.fr` is configured by default. Add your own, or remove it,
under **Instances**. Instances need hart **v0.9.0 or newer**.

| credential | searched |
|---|---|
| none | public pages |
| owner keys | plus everything under those owners |
| admin token | every owner |

Owner keys in `~/.hart/config` are used automatically, for its `HART_URL` only.
A credential is sent only to its own instance, over https or to this machine.

## Searching

Words are matched separately, in any order, and all of them must appear. Each
word is a case-insensitive regex. Quote a phrase to keep it together:
`"weekly report"`. Results are newest first.

- **Open** shows the page in your browser. **Copy URL** and **Copy hart get**
  copy the address or a CLI command.
- **Preview** shows the stored page inside the app, sandboxed with no network
  access. `hart data` values are not filled in, and JSX appears as source.
- **Reset password** (private pages, admin token) sets a random password and
  shows it once. Hart keeps only a hash, so an old password cannot be recovered.
  Owners that have a key also need that key.

`find-hart sync` updates the local copy without opening a window, and
`find-hart search <words> [--instance URL] [--vis public|unlisted|private|team]`
prints the matches as JSON.

## Your data

The app keeps a text copy of every page it can list in `~/.cache/find-hart`,
including private ones, readable by your user only. Credentials typed in the app
are stored in `~/.config/find-hart/config.json` (mode 600). Removing an instance
deletes its copy at the next sync.

## Limits

- Search covers the visible text of each page's latest version, not scripts, so
  pages that draw their content from embedded data match poorly.
- Without an admin token, at most the newest 1000 public pages of an instance
  are listed.
- The first sync downloads page by page and can take several minutes.
- Only the 100 newest matches are shown.

MIT license.
