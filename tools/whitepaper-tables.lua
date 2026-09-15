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
