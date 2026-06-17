// Small, framework-free helper for triggering a CSV download. Lives in
// `lib/` so the App component stays tidy and the helper is unit-testable
// in isolation if needed.

export function downloadText(filename: string, content: string, mime = 'text/csv') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  // Free the blob URL on the next tick so the browser has time to start
  // the download. Same pattern as the prototype.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
