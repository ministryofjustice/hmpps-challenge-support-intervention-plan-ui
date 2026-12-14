/**
 * @jest-environment jsdom
 */
import setUpBackToTop from '../../../../assets/js/suggestedCaseNotes/backToTop'

describe('suggested case notes back to top', () => {
  it('shows after scrolling past the heading and hides again when returning to it', () => {
    document.body.innerHTML = `
      <h2 id="suggested-case-notes-heading" tabindex="-1">Suggested Case Notes</h2>
      <a href="#suggested-case-notes-heading" data-qa="suggested-case-notes-back-to-top">Back to top</a>
    `
    const heading = document.getElementById('suggested-case-notes-heading')!
    const link = document.querySelector<HTMLAnchorElement>('[data-qa="suggested-case-notes-back-to-top"]')!
    const headingPosition = jest.spyOn(heading, 'getBoundingClientRect')
    headingPosition.mockReturnValue({ top: 100, bottom: 140 } as DOMRect)

    setUpBackToTop()
    expect(link.hidden).toBe(true)
    expect(link.classList.contains('suggested-case-notes__back-to-top--floating')).toBe(true)

    headingPosition.mockReturnValue({ top: -1, bottom: 39 } as DOMRect)
    window.dispatchEvent(new Event('scroll'))
    expect(link.hidden).toBe(true)

    headingPosition.mockReturnValue({ top: -40, bottom: 0 } as DOMRect)
    window.dispatchEvent(new Event('scroll'))
    expect(link.hidden).toBe(false)

    link.focus()
    headingPosition.mockReturnValue({ top: -0.5, bottom: 39.5 } as DOMRect)
    window.dispatchEvent(new Event('scroll'))
    expect(link.hidden).toBe(false)

    heading.focus()
    expect(link.hidden).toBe(true)
  })
})
