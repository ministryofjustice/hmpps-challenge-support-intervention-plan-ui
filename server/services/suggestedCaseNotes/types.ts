export type SuggestedCaseNotesBehaviourType =
  | 'usual_behaviour_presentation'
  | 'risks_and_triggers'
  | 'protective_factors'

export type SuggestedCaseNotesRequest = {
  referralId: string
  behaviourType: SuggestedCaseNotesBehaviourType
  sortField: string
  sortOrder: 'asc' | 'desc'
}

export type SuggestedCaseNoteRelevance = 'high' | 'medium' | 'low'

export type SuggestedCaseNoteResponseItem = {
  relevance: SuggestedCaseNoteRelevance
  caseNoteId: string
  annotatedCaseNote: string
  createdAt?: string
  createdBy?: string
  location?: string
  type?: string
  amendments?: SuggestedCaseNoteAmendment[]
}

export type SuggestedCaseNoteAmendment = {
  createdAt: string
  authorName?: string
  annotatedText: string
}

export type SuggestedCaseNotesResponse = {
  prisonerId: string
  referralId: string
  behaviourType: SuggestedCaseNotesBehaviourType
  sortField: string
  sortOrder: 'asc' | 'desc'
  suggestedCaseNotes: SuggestedCaseNoteResponseItem[]
}

const PRISONER_NUMBER_REGEX = /^[A-Z]\d{4}[A-Z]{2}$/

export const normalisePrisonerNumber = (value: string): string => value.trim().toUpperCase()

export const isValidPrisonerNumber = (value: string): boolean => PRISONER_NUMBER_REGEX.test(value)
