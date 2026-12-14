import replaceHighlightLinkWithButton from './highlighting'
import replaceSortLinksWithButtons from './sorting'
import setUpCaseNoteExpanding from './expanding'
import setUpBackToTop from './backToTop'

export const initSuggestedCaseNotes = () => {
  replaceHighlightLinkWithButton()
  replaceSortLinksWithButtons()
  setUpCaseNoteExpanding()
  setUpBackToTop()
}
