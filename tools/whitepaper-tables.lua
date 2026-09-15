-- Use wrapping columns: Pandoc's default l columns do not wrap Chinese prose.
function Table(tbl)
  if #tbl.colspecs == 3 then
    tbl.colspecs = {
      {pandoc.AlignLeft, 0.24},
      {pandoc.AlignLeft, 0.36},
      {pandoc.AlignLeft, 0.40}
    }
  elseif #tbl.colspecs == 2 then
    tbl.colspecs = {
      {pandoc.AlignLeft, 0.24},
      {pandoc.AlignLeft, 0.76}
    }
  end
  return tbl
end

-- Keep a major heading with its first subsection and opening paragraph.
function Header(header)
  if FORMAT:match('latex') and header.level == 1 then
    return {pandoc.RawBlock('latex', '\\Needspace{12\\baselineskip}'), header}
  end
end
