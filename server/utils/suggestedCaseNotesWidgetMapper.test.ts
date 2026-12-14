import { buildSuggestedCaseNotesWidgetModel } from './suggestedCaseNotesWidgetMapper'
import type { SuggestedCaseNotesResponse } from '../services/suggestedCaseNotes/suggestedCaseNotesService'
import responseFixture from '../services/suggestedCaseNotes/fixtures/csip-assist-response.json'

const typedResponseFixture = responseFixture as SuggestedCaseNotesResponse

const buildResponse = (): SuggestedCaseNotesResponse => structuredClone(typedResponseFixture)

describe('buildSuggestedCaseNotesWidgetModel', () => {
  it('preserves the API note order', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      response.suggestedCaseNotes[2]!,
      response.suggestedCaseNotes[0]!,
      response.suggestedCaseNotes[1]!,
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, feedbackLinkHref: '#' })

    expect(result.notes.map(note => note.itemId)).toEqual([
      'c9de3f42-1a05-4c37-ad83-2f4b8e561034',
      'f4ee95d0-49a4-46a2-a485-b8f26f089170',
      'a2bc7e31-8d14-4f29-bc92-1e3a7d450923',
    ])
  })

  it('builds plain and highlighted fragments and strips supported markup from text', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      {
        relevance: 'high',
        caseNoteId: '1',
        annotatedCaseNote: 'Before <mark><strong>highlighted section</strong></mark> after',
      },
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, feedbackLinkHref: '#' })

    expect(result.notes[0]).toMatchObject({
      caseNoteText: 'Before highlighted section after',
      textFragments: [
        { text: 'Before ', highlighted: false },
        { text: 'highlighted section', highlighted: true },
        { text: ' after', highlighted: false },
      ],
    })
  })

  it('falls back to one plain fragment when no mark tags are present', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      {
        relevance: 'low',
        caseNoteId: '2',
        annotatedCaseNote: 'No highlights available for this note.',
      },
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, showHighlighting: false, feedbackLinkHref: '#' })

    expect(result.showHighlighting).toBe(false)
    expect(result.notes[0]!.textFragments).toEqual([
      { text: 'No highlights available for this note.', highlighted: false },
    ])
  })

  it('builds highlighted fragments from supported span annotation markers', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      {
        relevance: 'medium',
        caseNoteId: '3',
        annotatedCaseNote: 'Prefix <span data="1"><strong>highlight</strong></span> suffix',
      },
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, feedbackLinkHref: '#' })

    expect(result.notes[0]).toMatchObject({
      caseNoteText: 'Prefix highlight suffix',
      textFragments: [
        { text: 'Prefix ', highlighted: false },
        { text: 'highlight', highlighted: true },
        { text: ' suffix', highlighted: false },
      ],
    })
  })

  it('maps case note metadata and amendment fragments', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      {
        relevance: 'high',
        caseNoteId: 'metadata-1',
        createdAt: '2026-05-24T09:00:00Z',
        createdBy: 'PCO Jones',
        location: 'Moorland (HMP & YOI)',
        type: 'General / History Sheet Entry',
        annotatedCaseNote: 'Original note',
        amendments: [
          {
            createdAt: '2026-08-05T16:45:00Z',
            authorName: 'Caseworker Smith',
            annotatedText: 'Amended <mark>positive behaviour</mark>',
          },
        ],
      },
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, feedbackLinkHref: '#' })

    expect(result.notes[0]).toMatchObject({
      itemId: 'metadata-1',
      createdAt: '2026-05-24T09:00:00Z',
      createdBy: 'PCO Jones',
      location: 'Moorland (HMP & YOI)',
      type: 'General / History Sheet Entry',
      amendments: [
        {
          createdAt: '2026-08-05T16:45:00Z',
          authorName: 'Caseworker Smith',
          textFragments: [
            { text: 'Amended ', highlighted: false },
            { text: 'positive behaviour', highlighted: true },
          ],
        },
      ],
    })
  })

  it('builds sort keys that mirror the API created and last amended date ordering', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      {
        relevance: 'high',
        caseNoteId: 'amended-later',
        createdAt: '2026-04-21T10:00:00Z',
        annotatedCaseNote: 'Note',
        amendments: [
          { createdAt: '2026-08-02T14:30:00Z', annotatedText: 'First' },
          { createdAt: '2026-08-04T08:15:00Z', annotatedText: 'Latest' },
        ],
      },
      {
        relevance: 'high',
        caseNoteId: 'no-amendments',
        createdAt: '2026-05-24T09:00:00Z',
        annotatedCaseNote: 'Note',
      },
      {
        relevance: 'high',
        caseNoteId: 'amendment-before-creation',
        createdAt: '2026-05-24T09:00:00Z',
        annotatedCaseNote: 'Note',
        amendments: [{ createdAt: '2026-01-01T00:00:00Z', annotatedText: 'Earlier' }],
      },
      {
        relevance: 'high',
        caseNoteId: 'no-dates',
        annotatedCaseNote: 'Note',
      },
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, feedbackLinkHref: '#' })

    expect(result.notes.map(note => note.sortKeys)).toEqual([
      { createdDate: Date.parse('2026-04-21T10:00:00Z'), lastAmendedDate: Date.parse('2026-08-04T08:15:00Z') },
      { createdDate: Date.parse('2026-05-24T09:00:00Z'), lastAmendedDate: Date.parse('2026-05-24T09:00:00Z') },
      { createdDate: Date.parse('2026-05-24T09:00:00Z'), lastAmendedDate: Date.parse('2026-05-24T09:00:00Z') },
      {},
    ])
  })

  it('uses the earliest valid note creation date for the result summary', () => {
    const response = buildResponse()
    response.suggestedCaseNotes = [
      {
        relevance: 'high',
        caseNoteId: 'newer',
        createdAt: '2026-05-24T09:00:00Z',
        annotatedCaseNote: 'Newer note',
      },
      {
        relevance: 'high',
        caseNoteId: 'older',
        createdAt: '2026-03-29T17:00:00Z',
        annotatedCaseNote: 'Older note',
      },
      {
        relevance: 'high',
        caseNoteId: 'undated',
        annotatedCaseNote: 'Undated note',
      },
    ]

    const result = buildSuggestedCaseNotesWidgetModel({ response, feedbackLinkHref: '#' })

    expect(result.oldestNoteCreatedAt).toBe('2026-03-29T17:00:00Z')
  })
})
