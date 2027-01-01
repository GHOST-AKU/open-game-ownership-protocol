-- Markdown keeps repository-relative navigation. Distributed documents link
-- to the exact source revision instead of nonexistent local .md files.
function Link(link)
  if link.target:match('^[%a][%w+.-]*:') or link.target:match('^#') then
    return link
  end
  local revision = os.getenv('OGOP_SOURCE_COMMIT')
  if not revision or not revision:match('^[0-9a-f]+$') or #revision ~= 40 then
    error('OGOP_SOURCE_COMMIT must identify the source commit')
  end
  local target = link.target
  if target:match('^%.%./%.%./') then
    target = target:sub(7)
  elseif target:match('^%.%./') then
    target = 'research/' .. target:sub(4)
  else
    target = 'research/comprehensive-report/' .. target
  end
  link.target = 'https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/' .. revision .. '/' .. target
  return link
end
