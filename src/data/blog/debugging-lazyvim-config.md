---
title: 'Debugging a Real LazyVim Config on Neovim 0.13'
description: 'Auditing my own LazyVim 16.0.1 and Neovim 0.13.0 setup: plugin spec overrides that silently fail, three colorschemes loaded at startup, dead disabled_plugins entries, a read-only Lua probe, and matched benchmarks.'
image: '/blogimage/lazyvim-under-the-hood.png'
tags: ['Neovim', 'LazyVim', 'Lua', 'Performance']
date: '2026-12-23'
isPublished: true
---

# Debugging a Real LazyVim Config on Neovim 0.13

Earlier this year I published a [beginner cheat sheet for Neovim and LazyVim](/blogs/lazyvim). Writing a follow-up cheat sheet would not teach anyone anything new. Instead, I opened my own `~/.config/nvim` running **Neovim 0.13.0** and **LazyVim 16.0.1** and audited what actually executes when the editor starts.

I expected a boring clean bill of health. Instead, an 80-line read-only Lua probe turned up six real problems hiding in a config that worked fine on the surface:

- **Three colorscheme plugins** loaded eagerly at startup when only `kanagawa` is active.
- A hand-written `lua/plugins.lua` file that tried to lazy-load `snacks.nvim` with `event = "VeryLazy"` — and **silently failed** because LazyVim's upstream `lazy = false` won the spec merge.
- Six plugins forced eager (`lazy = false`) that LazyVim normally defers.
- `nvim-lspconfig` stripped down from `event = { "BufReadPre", "BufNewFile" }` to `event = "BufReadPre"`.
- A `render-markdown.nvim` dependency line that pulled in the entire **30 MB** `mini.nvim` checkout when LazyVim already ships standalone `mini.icons` (**624 KB**).
- `"zipPlugin"` sitting in `disabled_plugins` doing **nothing**, because Neovim 0.13 ships `runtime/plugin/zip.lua` instead of `zipPlugin.vim`.

None of these broke editing. That is exactly why they stay invisible until you inspect the resolved plugin graph instead of trusting what your config files *look* like they do.

---

## 1. The Environment I Audited

Every command, line number, and measurement in this post comes from the exact setup below, inspected read-only on December 23, 2026:

| Component | Version / commit |
| --- | --- |
| Neovim | `v0.13.0` (LuaJIT `2.1.1795877850`) |
| LazyVim | `v16.0.1` (`99970099`) |
| lazy.nvim | `v11.17.5` (`85c7ff3`) |
| snacks.nvim | `882c996` (May 2026) |
| blink.cmp | `v1.10.2` (`78336bc`) |
| kanagawa.nvim | `bb85e4b` (May 2026) |
| tree-sitter CLI | `0.26.9` |

Two things immediately stand out if you still follow 2023–2024 LazyVim tutorials (including parts of my own earlier post):

1. **Telescope, `nvim-cmp`, and Neo-tree are gone from the default stack.** This config has zero of them installed. `snacks.nvim` owns the picker and file explorer, and `blink.cmp` handles completion (including cmdline completion).
2. **Neovim 0.11.2+ changed the baseline.** LazyVim 15+ dropped older Neovim compatibility, configures LSP with native `vim.lsp.config`, moved `mason.nvim` and `mason-lspconfig.nvim` to `v2.x`, switched `nvim-treesitter` to the `main` branch (which requires the `tree-sitter` CLI), and replaced Treesitter incremental selection with `flash.nvim`.

Even inside LazyVim's own upstream plugin files, history leaves fossils. `todo-comments.nvim` in `lua/lazyvim/plugins/editor.lua:258` still registers `cmd = { "TodoTrouble", "TodoTelescope" }` even on a setup with no Telescope installed.

---

## 2. First, Stop Trusting Single Startup Numbers

Before changing anything, check how Neovim startup is usually quoted online.

![LazyVim upstream README dashboard screenshot showing 49 plugins loaded in 12.5ms](/blogimage/lazyvim-dashboard-readme.png)

*Image: [LazyVim/LazyVim](https://github.com/LazyVim/LazyVim) README dashboard screenshot (upstream example). The 12.5 ms figure belongs to that upstream capture, not my machine.*

That `12.5ms` number on a dashboard looks great in a screenshot, so people naturally compare it to `nvim --startuptime` or a headless script. Those numbers do **not** measure the same clock or the same lifecycle event.

In `lazy.nvim`'s own source (`lua/lazy/stats.lua` and `lua/lazy/core/config.lua:325-330`):

- `stats.startuptime` is recorded inside a `UIEnter` autocmd — so when you query `require("lazy").stats().startuptime` in `nvim --headless`, it literally returns **`0`**.
- On Linux and macOS, `lazy.nvim` calls `clock_gettime(CLOCK_PROCESS_CPUTIME_ID)` via LuaJIT FFI (`real_cputime = true`). That measures **process CPU time**, not wall-clock time spent waiting on disk I/O or terminal setup.
- `nvim --startuptime` logs **wall-clock elapsed time** up to `--- NVIM STARTED ---`, including Vim runtime scripts and sourcing.

On top of that, filesystem cache state swamps micro-optimizations:

- My **very first** `nvim --headless --startuptime` run in this session took **82.08 ms**.
- My next **20 warm runs** of the *exact same unmodified config* spanned **22.08 ms to 39.95 ms** (median **27.20 ms**).

A single screenshot tells you almost nothing. You need interleaved trials and a structural audit of *what actually loaded*.

---

## 3. A Read-Only Probe You Can Run on Your Own Config

Instead of guessing from Lua files, inspect the resolved `lazy.core.config.plugins` table after `lazy.nvim` finishes configuring specs.

I wrote a small, read-only script with no external dependencies: [download lazyvim-audit.lua](/blog-assets/lazyvim-audit.lua) and [inspect my exact saved output](/blog-assets/lazyvim-audit-output.json).

Run it against your own config without touching any files:

```bash
nvim --headless -c 'luafile lazyvim-audit.lua' +qa
```

Here is the actual JSON output from my `~/.config/nvim` (pretty-printed with `python3 -m json.tool`):

```json
{
  "neovim": "0.13.0+v0.13.0",
  "active_colorscheme": "kanagawa",
  "loaded_colorscheme_plugins": [
    "catppuccin",
    "kanagawa.nvim",
    "tokyonight.nvim"
  ],
  "lazy_false_with_trigger": [
    {
      "name": "snacks.nvim",
      "lazy": false,
      "priority": 1000,
      "event": "VeryLazy"
    }
  ],
  "unmatched_disabled_plugins": [
    "tohtml",
    "zipPlugin"
  ],
  "zip_lua_loaded": true,
  "netrw_loaded": true,
  "lspconfig_event": "BufReadPre",
  "mini_nvim_registered": true,
  "lazy_stats": {
    "startuptime_ms": 0,
    "registered_plugins": 40,
    "loaded_at_start": 10,
    "real_cputime": true,
    "note": "startuptime is 0 in headless mode because UIEnter never fires"
  }
}
```

Every single bug in the rest of this post is right there in 32 lines of JSON.

---

## 4. Trap #1: `lua/plugins.lua` and `lazy.nvim` Spec Merging

In `lua/config/lazy.lua`, the standard LazyVim loader imports `{ import = "plugins" }`. In `lazy.nvim`, that imports **both** `lua/plugins.lua` *and* every file inside `lua/plugins/*.lua`.

My config had a leftover `lua/plugins.lua` whose header comment claimed:

```lua
-- This file controls which custom plugins are loaded and when
```

In reality, it listed 30 short plugin names (like `"snacks.nvim"`, `"catppuccin"`, and `"nvim-lspconfig"`) with hand-written `lazy` and `event` fields — silently fighting LazyVim's upstream specs.

Compare what my file wrote against what LazyVim 16.0.1 actually defines in `lua/lazyvim/plugins/`:

| Plugin | LazyVim 16.0.1 default | My `lua/plugins.lua` override | Resolved runtime state |
| --- | --- | --- | --- |
| `snacks.nvim` | `lazy = false, priority = 1000` | `event = "VeryLazy"` | **`lazy = false, priority = 1000, event = "VeryLazy"`** (still eager) |
| `tokyonight.nvim` | `lazy = true` | `lazy = false, priority = 1000` | **Forced eager** |
| `catppuccin` | `lazy = true` | `lazy = false, priority = 1000` | **Forced eager** |
| `mini.icons` | `lazy = true` | `lazy = false` | **Forced eager** |
| `nui.nvim` | `lazy = true` | `lazy = false` | **Forced eager** |
| `plenary.nvim` | `lazy = true` | `lazy = false` | **Forced eager** |
| `friendly-snippets` | Dependency of `blink.cmp` (`InsertEnter`, `CmdlineEnter`) | `lazy = false` | **Forced eager** |
| `nvim-lspconfig` | `event = { "BufReadPre", "BufNewFile" }` | `event = "BufReadPre"` | **Dropped `BufNewFile`** |
| `nvim-treesitter` | `event = { "LazyFile", "VeryLazy" }` | `event = "VeryLazy"` | **Dropped `LazyFile`** |

Two subtleties here are worth understanding:

### Why `event = "VeryLazy"` did not lazy-load `snacks.nvim`

Look at `lazy.nvim/lua/lazy/core/plugin.lua:235-243`:

```lua
if plugin.lazy == nil then
  local lazy = plugin._.dep
    or Config.options.defaults.lazy
    or plugin.event
    or plugin.keys
    or plugin.ft
    or plugin.cmd
  plugin.lazy = lazy and true or false
end
```

`lazy.nvim` only infers `lazy = true` from `event`, `ft`, `cmd`, or `keys` when **`plugin.lazy == nil`**. Because LazyVim's `lua/lazyvim/plugins/init.lua:18-20` already set `lazy = false` explicitly, adding `event = "VeryLazy"` in a second spec leaves `lazy = false` intact. You end up with a misleading spec that loads eagerly anyway — which is good for `snacks.nvim` (it installs early helpers like `bigfile`, `quickfile`, and notifications), and awful for your mental model.

### Why short plugin names are brittle

Entries like `{ "catppuccin", lazy = false }` have no GitHub owner prefix (`catppuccin/nvim`). They only work because LazyVim already declared the full repo spec earlier in the import list. Copy that file into a standalone `lazy.nvim` config and it fails to resolve.

And about `nvim-lspconfig`: dropping `"BufNewFile"` from `event = { "BufReadPre", "BufNewFile" }` is sloppy, though I tested `nvim --headless /tmp/does-not-exist-test.ts` and Neovim still fired `BufReadPre` on a missing file path so `nvim-lspconfig` loaded in both configs anyway. Do not claim a breakage you did not reproduce — the real win from removing `lua/plugins.lua` is stopping it from overriding upstream event lists and forcing six plugins eager.

### How `LazyFile` fits in

LazyVim maps a custom `LazyFile` event (`lua/lazyvim/util/plugin.lua:11,84-90`) to:

```lua
M.lazy_file_events = { "BufReadPost", "BufNewFile", "BufWritePre" }
```

When a user file overrides `event = "VeryLazy"` on a plugin that upstream wired to `{ "LazyFile", "VeryLazy" }`, you replace LazyVim's trigger list instead of extending it. If you do not have a specific problem to solve, delete the duplicate spec and let LazyVim manage lifecycle events.

---

## 5. Trap #2: Three Colorschemes Loaded When You Use One

![Kanagawa Neovim colorscheme preview showing Lotus, Dragon, and Wave variants](/blogimage/kanagawa-nvim-preview.png)

*Image: [rebelot/kanagawa.nvim](https://github.com/rebelot/kanagawa.nvim) README preview showing all three Kanagawa themes (Lotus, Dragon, Wave). Upstream project preview, not a capture of my terminal.*

I only use `kanagawa` (`wave` for dark mode, `lotus` for light). Yet my startup log loaded all three colorscheme plugins:

```text
014.880  000.520  000.425: require('tokyonight')
019.067  001.869  000.844: require('catppuccin.lib.detect_integrations')
020.741  001.031  000.553: sourcing .../kanagawa.nvim/colors/kanagawa.vim
```

Two separate mistakes stacked together:

1. `lua/plugins.lua` forced `lazy = false, priority = 1000` on both `tokyonight.nvim` and `catppuccin`, overriding LazyVim's own `lazy = true` in `lua/lazyvim/plugins/colorscheme.lua`.
2. `lua/plugins/kanagawa.lua` ran `vim.cmd("colorscheme kanagawa")` inside a `config` function instead of declaring `opts = { colorscheme = "kanagawa" }` on `LazyVim/LazyVim`. LazyVim's default `colorscheme` option (`lua/lazyvim/config/init.lua:13-15`) calls `require("tokyonight").load()` — so you trigger Tokyo Night's loader before switching away from it.

The fix is just using LazyVim's actual contract:

```lua
-- lua/plugins/kanagawa.lua
return {
  {
    "rebelot/kanagawa.nvim",
    lazy = true,
    opts = {
      theme = "wave",
      background = {
        dark = "wave",
        light = "lotus",
      },
    },
  },
  {
    "LazyVim/LazyVim",
    opts = {
      colorscheme = "kanagawa",
    },
  },
}
```

With `lazy = true` on `kanagawa.nvim` and `colorscheme = "kanagawa"` on `LazyVim/LazyVim`, `lazy.nvim` intercepts `ColorSchemePre` when LazyVim applies the theme and loads `kanagawa.nvim` automatically. Neither `tokyonight` nor `catppuccin` gets required at all (`package.loaded["tokyonight"] == nil`, `package.loaded["catppuccin"] == nil`).

---

## 6. Trap #3: Copy-Pasting `mini.nvim` When You Already Have `mini.icons`

My `lua/plugins/render-markdown.lua` used the first example from the plugin's README:

```lua
dependencies = {
  "nvim-treesitter/nvim-treesitter",
  "nvim-mini/mini.nvim",
}
```

LazyVim does **not** install the full `mini.nvim` suite — it installs standalone modules (`mini.ai`, `mini.icons`, `mini.pairs`). Because I pasted the `mini.nvim` line instead of the commented-out `mini.icons` alternative right below it in the README, `lazy-lock.json` pinned an entire extra monorepo checkout:

| Directory in `~/.local/share/nvim/lazy/` | Disk size |
| --- | --- |
| `mini.nvim` | **30 MB** |
| `mini.icons` | **624 KB** |
| `mini.ai` | **620 KB** |
| `mini.pairs` | **416 KB** |

This is mostly a disk and update-churn cost rather than a startup-time cost (LazyVim did not eagerly load `mini.nvim` at headless startup), but swapping `"nvim-mini/mini.nvim"` for `"nvim-mini/mini.icons"` drops the registered plugin count from **40 → 39** and removes 30 MB of redundant plugin code.

---

## 7. Trap #4: `disabled_plugins` Silently Breaks on Neovim 0.13

In `lua/config/lazy.lua`, the starter config listed:

```lua
disabled_plugins = {
  "gzip",
  -- "matchit",
  -- "matchparen",
  -- "netrwPlugin",
  "tarPlugin",
  "tohtml",
  "tutor",
  "zipPlugin",
}
```

Look at how `lazy.nvim` matches those strings in `lua/lazy/core/loader.lua:448-451`:

```lua
local ext = name:sub(-3)
name = name:sub(1, -5)
if (t == "file" or t == "link") and (ext == "lua" or ext == "vim")
  and not M.disabled_rtp_plugins[name] then
  files[#files + 1] = path
end
```

It strips the 4-character extension (`.lua` or `.vim`) from every file in `$VIMRUNTIME/plugin/` and checks exact stem equality.

Now list `/usr/share/nvim/runtime/plugin/` on Neovim 0.13.0:

```text
autoread.lua     dir.lua          editorconfig.lua  gzip.vim
man.lua          matchit.vim      matchparen.lua    net.lua
netrwPlugin.vim  osc52.lua        rplugin.vim       shada.lua
spellfile.lua    tarPlugin.vim    tutor.vim         zip.lua
```

Two entries in `disabled_plugins` no longer match anything:

1. **`"tohtml"`** — no `tohtml` file exists under `runtime/plugin/`.
2. **`"zipPlugin"`** — Neovim 0.13 ships **`zip.lua`** instead of `zipPlugin.vim`.

Because `"zipPlugin"` misses `"zip"`, my startup log still sourced `/usr/share/nvim/runtime/plugin/zip.lua` (`0.157 ms`) and registered `BufReadCmd` autocmds for **58 archive extensions** (`.zip`, `.jar`, `.whl`, `.docx`, `.apk`, and so on). Changing `"zipPlugin"` to `"zip"` stops it immediately (`zip_lua_loaded: false`).

And notice `netrwPlugin.vim`: it was commented out in `lazy.lua`, so Neovim sourced `netrwPlugin.vim` (`v184`) even though `snacks.explorer` defaults to `replace_netrw = true` — which literally runs `pcall(vim.api.nvim_del_augroup_by_name, "FileExplorer")` at startup (`snacks.nvim/lua/snacks/explorer/init.lua:18,27-29`). Only disable `"netrwPlugin"` if you genuinely rely on `snacks.explorer` (or another file manager) and do not need legacy netrw commands like `:Explore`.

### Bonus check: redundant `lazyvim.json` extras

My `lazyvim.json` also listed both:

- `"lazyvim.plugins.extras.lang.typescript"`
- `"lazyvim.plugins.extras.lang.typescript.vtsls"`

In LazyVim 16.0.1 (`lua/lazyvim/plugins/extras/lang/typescript/init.lua`), `lang.typescript` already registers `vtsls` as its default `ts_lsp` via `LazyVim.config.register_defaults("ts_lsp", ...)`. Listing `lang.typescript.vtsls` explicitly is harmless — and actually useful *if* you want to pin `vtsls` as LazyVim adds the faster `tsc` option (commit `c8cd5a0c` transitions `tsgo` to `tsc`). Just know whether you meant to pin it or simply clicked both extras in `:LazyExtras`.

---

## 8. Controlled Benchmark: What Actually Got Faster (and What Didn't)

To test the fixes without modifying `~/.config/nvim`, I built isolated temporary configs in `/tmp` using `XDG_CONFIG_HOME` and `NVIM_APPNAME`, pointed read-only at the exact same `~/.local/share/nvim/lazy` directory, and kept **`checker = { enabled = true, notify = false }` identical across all three variants** so an unrelated toggle would not skew the results.

After 2 warmups per variant, I ran **20 interleaved trials** of `nvim --headless --startuptime <log> +qa`:

| Variant | Plugins (loaded / total) | `zip.lua` loaded | Median total (ms) | Min–Max (ms) | Mean ± Stdev (ms) | Median `require('config.lazy')` (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| `current` (`~/.config/nvim`) | **10 / 40** | `true` | **27.20** | 22.08–39.95 | 27.76 ± 4.36 | 22.32 |
| `clean_matched` (no `lua/plugins.lua`, `opts.colorscheme`, `mini.icons`) | **4 / 39** | `true` | **20.18** | 17.07–46.34 | 22.69 ± 7.62 | 14.96 |
| `clean_zip_matched` (same + `"zipPlugin"` → `"zip"`) | **4 / 39** | `false` | **21.45** | 18.03–45.59 | 23.43 ± 5.96 | 17.00 |

All three variants exited `0` with empty `stderr` and reported `vim.g.colors_name == "kanagawa"`. The only four plugins left loaded at headless start in the clean variants were:

```text
LazyVim, kanagawa.nvim, lazy.nvim, snacks.nvim
```

Two honest takeaways from that table:

1. **Removing `lua/plugins.lua` + fixing `kanagawa.lua` + dropping `mini.nvim` produced a clear, repeatable change:** eager plugins dropped from **10 → 4**, `tokyonight` and `catppuccin` stopped loading, `mini.nvim` (30 MB) became unnecessary, and median headless startup dropped by roughly **7 ms** (`27.20` → `20.18` ms; `require('config.lazy')` from `22.32` → `14.96` ms).
2. **Fixing `"zipPlugin"` → `"zip"` is a correctness fix, not a speed win.** Stopping `zip.lua` removed 58 unneeded `BufReadCmd` patterns, yet its ~0.16 ms cost disappeared completely inside normal OS scheduling variance (`20.18` ms vs `21.45` ms median across 20 runs, with single spikes up to 46 ms).

### What this benchmark did not measure

- **Interactive terminal startup (`UIEnter` + `VeryLazy` + drawing frames).** Deferring `mini.icons` and `friendly-snippets` keeps headless startup cleaner, but in an interactive editing session both still load once the UI or Insert mode needs them.
- **LSP attach time** (`vtsls` indexing a real TypeScript repository) or **buffer-opening latency**.
- **Cold-cache startup** (only the first run hit cold cache at 82.08 ms; the 20-trial table is warm-cache).

---

## 9. If You Want to Audit Your Own LazyVim Setup

1. Run [lazyvim-audit.lua](/blog-assets/lazyvim-audit.lua) with `nvim --headless -c 'luafile lazyvim-audit.lua' +qa`.
2. Check `loaded_colorscheme_plugins`: if more than one colorscheme appears, check for `lazy = false` overrides and make sure your theme is configured through `{ "LazyVim/LazyVim", opts = { colorscheme = "..." } }`.
3. Check `lazy_false_with_trigger`: any entry with both `lazy = false` and an `event`/`ft`/`cmd`/`keys` field is a merged spec where your trigger is not controlling startup.
4. Check `unmatched_disabled_plugins`: every entry there is a dead string that no longer matches a file stem in `$VIMRUNTIME/plugin/`.
5. Benchmark fixes with **interleaved trials** and **matched options** — never compare one cold run or a dashboard screenshot against a warm `--startuptime` log.

If you are still learning modal editing and core keybindings first, start with my earlier [Getting Started with Neovim and LazyVim](/blogs/lazyvim) post, then come back to this audit once you start customizing `lua/plugins/`.

---

## References

- [LazyVim repository and documentation](https://github.com/LazyVim/LazyVim) — upstream defaults, `NEWS.md` (14.x / 15.x / 16.x), and dashboard screenshot
- [lazy.nvim plugin specification & loader](https://github.com/folke/lazy.nvim) — `lua/lazy/stats.lua`, `lua/lazy/core/plugin.lua`, and `lua/lazy/core/loader.lua`
- [snacks.nvim](https://github.com/folke/snacks.nvim) — `snacks.explorer` `replace_netrw` implementation
- [kanagawa.nvim](https://github.com/rebelot/kanagawa.nvim) — colorscheme preview artwork
- [render-markdown.nvim](https://github.com/MeanderingProgrammer/render-markdown.nvim) — optional `mini.icons` vs `mini.nvim` dependency documentation
- [blink.cmp](https://github.com/saghen/blink.cmp) — default LazyVim completion engine
- [Download lazyvim-audit.lua](/blog-assets/lazyvim-audit.lua) and [saved JSON output](/blog-assets/lazyvim-audit-output.json)
- Cover image marks: [Neovim mark](https://commons.wikimedia.org/wiki/File:Neovim-mark.svg) by Jason Long ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) and the [LazyVim icon](https://www.lazyvim.org/img/icon-dark.svg), composited onto a dark grid background
