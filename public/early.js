// Runs before the page paints: saved theme, and whether saved work is about to load.
try {
  var root = document.documentElement
  if (localStorage.theme === 'dark' || localStorage.theme === 'light') root.dataset.theme = localStorage.theme
  var key = root.dataset.savedKey
  if (key && (localStorage.getItem(key) || location.search)) root.dataset.returning = ''
  // If the app never starts, show the page anyway.
  setTimeout(function () { delete root.dataset.returning }, 4000)
} catch (error) {}
