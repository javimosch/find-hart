# find-hart

A small Linux desktop app: regex-search the artifacts of several
[hart](https://github.com/javimosch/machin-hart) instances at once, newest first.

    ./install.sh

Needs `machin`, `zig`, `rg`, `libwebkit2gtk-4.1-dev`, `libsqlite3-dev`, `libssl-dev`.

## Searching

Words are matched separately, in any order, and all of them must appear:
`subscribers vdb`. Each word is a case-insensitive regex. Quote a phrase to keep
it together: `"weekly report"`.

## What it can see

`https://hart.intrane.fr` is configured by default. Add others under **Instances**.

| credential | searched |
|---|---|
| none | public pages |
| owner keys | plus everything under those owners |
| admin token | every owner |

Owner keys in `~/.hart/config` are used automatically, for its `HART_URL` only.
Keys are sent only to their own instance, and only over https (or localhost).

## Preview and passwords

**Preview** shows a page inside the app, sandboxed with no network access. It
shows the stored page: `hart data` values are not filled in, and JSX appears as
source.

With an admin token, private pages also get **Reset password**: it sets a random
password and shows it once. Hart keeps only a hash, so an old password cannot be
recovered. Owners that have a key also need that key.

## Limits

- Searches the visible text of each page's latest version, not scripts, so pages
  that draw their content from embedded JSON match poorly.
- hart has no paging: without an admin token, at most the newest 1000 public
  pages of an instance are listed.
- The first sync downloads page by page (420 pages took about 4 minutes).
- The 100 newest matches are shown.
- A text copy lives in `~/.cache/find-hart` (owner-only), and keys typed in the
  app in `~/.config/find-hart/config.json` (mode 600).

`find-hart sync` updates the copy without opening a window.
