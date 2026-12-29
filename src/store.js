function readWorkspace() {
  if (persist) {
    try {
      const saved = JSON.parse(localStorage.getItem(storage))
      if (saved?.projects?.[saved.idx]) return saved
    } catch {
      persist = false
    }
  }
  return seed()
}
function storeWorkspace(db) {
  return JSON.stringify(db)
}
function transcript(value) {
  return '<div class="transcript">' + e(value) + '</div>'
}
function noteRounds(note) {
  return note.rounds || [note.n || 1]
}
