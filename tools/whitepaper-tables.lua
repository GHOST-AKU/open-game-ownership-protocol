-- Keep the review-response appendix within the PDF text width.
function Table(tbl)
  if #tbl.colspecs == 3
      and pandoc.utils.stringify(tbl):find("评审问题", 1, true) then
    tbl.colspecs = {
      {pandoc.AlignLeft, 0.22},
      {pandoc.AlignLeft, 0.50},
      {pandoc.AlignLeft, 0.28}
    }
    return tbl
  end
end
