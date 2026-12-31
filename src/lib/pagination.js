export function paginateItems(items, requestedPage, pageSize = 24) {
  const safePageSize = Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 24
  const pageCount = Math.max(1, Math.ceil(items.length / safePageSize))
  const page = Math.min(pageCount, Math.max(1, Math.floor(Number(requestedPage) || 1)))
  return {
    page,
    pageCount,
    items: items.slice((page - 1) * safePageSize, page * safePageSize),
  }
}
