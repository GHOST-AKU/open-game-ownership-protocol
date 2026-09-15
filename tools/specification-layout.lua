-- Layout only: source prose and table cells are left intact.
function Table(tbl)
  local n = #tbl.colspecs
  if n == 2 then
    tbl.colspecs = {{pandoc.AlignLeft, 0.27}, {pandoc.AlignLeft, 0.73}}
  elseif n == 3 then
    tbl.colspecs = {{pandoc.AlignLeft, 0.25}, {pandoc.AlignLeft, 0.30}, {pandoc.AlignLeft, 0.45}}
  elseif n > 0 then
    -- Pandoc writes two-decimal widths; ensure their sum remains exactly one.
    local width = math.floor(100 / n) / 100
    for i = 1, n do
      tbl.colspecs[i] = {pandoc.AlignLeft, i == n and (1 - width * (n - 1)) or width}
    end
  end
  return tbl
end
-- Allow long identifiers and inline record examples to wrap without editing
-- source characters. seqsplit adds only discretionary line-break opportunities.
local function escape_tex(text)
  local chars = {['\\']='\\textbackslash{}', ['{']='\\{', ['}']='\\}',
    ['_']='\\_', ['%']='\\%', ['$']='\\$', ['#']='\\#', ['&']='\\&',
    ['~']='\\textasciitilde{}', ['^']='\\textasciicircum{}', [' ']='\\ '}
  return text:gsub('[\\{}_%$#&~%^ ]', chars)
end
function Code(code)
  if #code.text > 32 then
    return pandoc.RawInline('latex', '\\texttt{\\seqsplit{' .. escape_tex(code.text) .. '}}')
  end
end
function Str(str)
  local result = {}; local cursor = 1; local changed = false
  for first, token, after in str.text:gmatch('()([%w_,{}()="./:-]+)()') do
    if #token > 40 then
      if first > cursor then table.insert(result, pandoc.Str(str.text:sub(cursor, first - 1))) end
      table.insert(result, pandoc.RawInline('latex', '\\seqsplit{' .. escape_tex(token) .. '}'))
      cursor = after; changed = true
    end
  end
  if changed then
    if cursor <= #str.text then table.insert(result, pandoc.Str(str.text:sub(cursor))) end
    return result
  end
end
function CodeBlock(block)
  -- The single-line equivalence display uses a mathematical glyph unavailable
  -- in the installed monospace font. Keep the text and render that glyph in math.
  if block.text:find('⇔', 1, true) then
    local value = escape_tex(block.text):gsub('⇔', '\\(\\Leftrightarrow\\)')
    return pandoc.RawBlock('latex', '\\begin{quote}\\ttfamily ' .. value .. '\\end{quote}')
  end
end
function Header(h)
  if h.level == 1 then
    return {pandoc.RawBlock('latex', '\\clearpage'), h}
  end
  local lines = h.level == 2 and 14 or (h.level == 3 and 10 or 7)
  local title = pandoc.utils.stringify(h.content)
  if title:find('版本记录') or title:find('修订记录') then lines = 18 end
  return {pandoc.RawBlock('latex', '\\Needspace{' .. lines .. '\\baselineskip}'), h}
end
