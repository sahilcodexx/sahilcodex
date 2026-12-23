-- Read-only LazyVim startup and plugin-spec audit.
-- Run with:
--   nvim --headless -c 'luafile lazyvim-audit.lua' +qa
-- Makes no changes to your Neovim config or installed plugins.

local cfg = require("lazy.core.config")
local stats = require("lazy").stats()

local loaded = {}
local loaded_colorschemes = {}
local lazy_false_with_trigger = {}

for name, p in pairs(cfg.plugins) do
  if p._.loaded then
    table.insert(loaded, name)
    if p.dir and vim.fn.isdirectory(p.dir .. "/colors") == 1 then
      table.insert(loaded_colorschemes, name)
    end
  end
  if p.lazy == false and (p.event or p.ft or p.cmd or p.keys) then
    table.insert(lazy_false_with_trigger, {
      name = name,
      lazy = p.lazy,
      priority = p.priority,
      event = p.event,
    })
  end
end
table.sort(loaded)
table.sort(loaded_colorschemes)
table.sort(lazy_false_with_trigger, function(a, b)
  return a.name < b.name
end)

-- Compare lazy.nvim's disabled_plugins stems against $VIMRUNTIME/plugin/*.{lua,vim}.
local runtime_dir = vim.env.VIMRUNTIME .. "/plugin"
local runtime_stems = {}
local handle = vim.uv.fs_scandir(runtime_dir)
if handle then
  while true do
    local entry = vim.uv.fs_scandir_next(handle)
    if not entry then
      break
    end
    local ext = entry:sub(-3)
    if ext == "lua" or ext == "vim" then
      runtime_stems[entry:sub(1, -5)] = entry
    end
  end
end

local unmatched_disabled = {}
for _, name in ipairs(cfg.options.performance.rtp.disabled_plugins or {}) do
  if not runtime_stems[name] then
    table.insert(unmatched_disabled, name)
  end
end
table.sort(unmatched_disabled)

local report = {
  neovim = tostring(vim.version()),
  active_colorscheme = vim.g.colors_name,
  lazy_stats = {
    startuptime_ms = stats.startuptime,
    real_cputime = stats.real_cputime,
    registered_plugins = stats.count,
    loaded_at_start = #loaded,
    note = stats.startuptime == 0 and "startuptime is 0 in headless mode because UIEnter never fires" or nil,
  },
  loaded_plugins = loaded,
  loaded_colorscheme_plugins = loaded_colorschemes,
  lazy_false_with_trigger = lazy_false_with_trigger,
  unmatched_disabled_plugins = unmatched_disabled,
  netrw_loaded = vim.g.loaded_netrwPlugin ~= nil,
  zip_lua_loaded = vim.g.loaded_nvim_zip_plugin ~= nil,
  lspconfig_event = cfg.plugins["nvim-lspconfig"] and cfg.plugins["nvim-lspconfig"].event or nil,
  mini_nvim_registered = cfg.plugins["mini.nvim"] ~= nil,
}

io.write(vim.json.encode(report) .. "\n")
