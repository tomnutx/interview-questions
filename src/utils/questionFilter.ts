export interface QuestionState {
  difficulty: string
  tags: Set<string>
  keyword: string
  page: number
}

export function matchesQuestion(li: HTMLLIElement, state: QuestionState) {
  const diffOk = state.difficulty === 'all' || li.dataset.difficulty === state.difficulty
  const tags = (li.dataset.tags || '').split(',').filter(Boolean)
  const tagOk = state.tags.size === 0 || [...state.tags].some((t) => tags.includes(t))
  const keywordOk =
    !state.keyword ||
    (li.dataset.title || '').includes(state.keyword) ||
    tags.some((t) => t.toLowerCase().includes(state.keyword))
  return diffOk && tagOk && keywordOk
}

export function filterQuestionItems(items: HTMLLIElement[], state: QuestionState) {
  return items.filter((li) => matchesQuestion(li, state))
}