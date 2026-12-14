const setUpBackToTop = () => {
  const link = document.querySelector<HTMLAnchorElement>('[data-qa="suggested-case-notes-back-to-top"]')
  const heading = document.getElementById('suggested-case-notes-heading')
  if (!link || !heading) return

  const updateVisibility = () => {
    link.hidden = heading.getBoundingClientRect().bottom > 0 && document.activeElement !== link
  }

  link.classList.add('suggested-case-notes__back-to-top--floating')
  updateVisibility()
  window.addEventListener('scroll', updateVisibility, { passive: true })
  link.addEventListener('blur', updateVisibility)
}

export default setUpBackToTop
