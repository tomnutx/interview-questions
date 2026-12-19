export function initTheme() {
  const stored = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  if (stored === 'dark' || (!stored && prefersDark)) {
    document.documentElement.classList.add('dark')
  }
}

export function toggleTheme() {
  const root = document.documentElement
  root.classList.toggle('dark')
  localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light')
}