export interface PaginationOptions {
  pageSize?: number
  onChange?: (page: number) => void
}

export function createPagination({ pageSize = 10, onChange }: PaginationOptions = {}) {
  let currentPage = 1

  const getTotalPages = (total: number) => Math.max(1, Math.ceil(total / pageSize))

  const clampPage = (page: number, total: number) =>
    Math.min(Math.max(1, page), getTotalPages(total))

  const getPageSlice = <T>(list: T[], page?: number) => {
    const target = clampPage(page ?? currentPage, list.length)
    const start = (target - 1) * pageSize
    return {
      page: target,
      items: list.slice(start, start + pageSize),
      total: list.length,
      totalPages: getTotalPages(list.length),
    }
  }

  const setPage = (page: number, total: number) => {
    const next = clampPage(page, total)
    if (next !== currentPage) {
      currentPage = next
      onChange?.(next)
    }
    return currentPage
  }

  const reset = () => {
    currentPage = 1
  }

  return { setPage, reset, getPageSlice, getTotalPages }
}