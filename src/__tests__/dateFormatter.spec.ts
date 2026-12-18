import { describe, expect, it } from 'vitest'

import { formatDate, formatDateRange } from '@/utils/dateFormatter'

// ==================================================
// A. DATE FORMATTING
// ==================================================

describe('formatDate', () => {
  // ==================================================
  // A.1. YEAR PRECISION
  // ==================================================

  // TC-DATE-001
  it.each([
    ['2021', '2021'],
    ['2026', '2026'],
    ['1999', '1999'],
    ['2000', '2000'],
    ['0001', '0001'],
    ['9999', '9999'],
  ])('preserves year precision for "%s"', (input, expected) => {
    expect(formatDate(input)).toBe(expected)
  })

  // TC-DATE-002
  it('preserves a four-digit zero year according to the current contract', () => {
    expect(formatDate('0000')).toBe('0000')
  })

  // ==================================================
  // A.2. MONTH AND YEAR PRECISION
  // ==================================================

  // TC-DATE-003
  it.each([
    ['2026-01', 'Jan 2026'],
    ['2026-02', 'Feb 2026'],
    ['2026-03', 'Mar 2026'],
    ['2026-04', 'Apr 2026'],
    ['2026-05', 'May 2026'],
    ['2026-06', 'Jun 2026'],
    ['2026-07', 'Jul 2026'],
    ['2026-08', 'Aug 2026'],
    ['2026-09', 'Sep 2026'],
    ['2026-10', 'Oct 2026'],
    ['2026-11', 'Nov 2026'],
    ['2026-12', 'Dec 2026'],
  ])('formats month-year input "%s" as "%s"', (input, expected) => {
    expect(formatDate(input)).toBe(expected)
  })

  // ==================================================
  // A.3. FULL DATE PRECISION
  // ==================================================

  // TC-DATE-004
  it.each([
    ['2026-01-01', 'Jan 1, 2026'],
    ['2026-01-31', 'Jan 31, 2026'],
    ['2026-02-28', 'Feb 28, 2026'],
    ['2026-04-30', 'Apr 30, 2026'],
    ['2026-06-15', 'Jun 15, 2026'],
    ['2026-09-09', 'Sep 9, 2026'],
    ['2026-12-18', 'Dec 18, 2026'],
    ['2026-12-31', 'Dec 31, 2026'],
  ])('formats full date "%s" as "%s"', (input, expected) => {
    expect(formatDate(input)).toBe(expected)
  })

  // ==================================================
  // A.4. INPUT NORMALIZATION
  // ==================================================

  // TC-DATE-005
  it.each([
    [' 2026 ', '2026'],
    [' 2026-12 ', 'Dec 2026'],
    [' 2026-12-18 ', 'Dec 18, 2026'],
    ['\t2026-01\t', 'Jan 2026'],
    ['\n2026-01-01\n', 'Jan 1, 2026'],
    [' \t2026-06-15\n ', 'Jun 15, 2026'],
  ])('trims surrounding whitespace from "%s"', (input, expected) => {
    expect(formatDate(input)).toBe(expected)
  })

  // ==================================================
  // A.5. LEAP YEAR VALIDATION
  // ==================================================

  // TC-DATE-006
  it.each([
    ['2024-02-29', 'Feb 29, 2024'],
    ['2000-02-29', 'Feb 29, 2000'],
    ['2028-02-29', 'Feb 29, 2028'],
  ])('accepts valid leap-year date "%s"', (input, expected) => {
    expect(formatDate(input)).toBe(expected)
  })

  // TC-DATE-007
  it.each(['1900-02-29', '2023-02-29', '2025-02-29', '2026-02-29', '2100-02-29'])(
    'rejects invalid leap-year date "%s"',
    (input) => {
      expect(formatDate(input)).toBe('Unknown date')
    },
  )

  // ==================================================
  // A.6. INVALID MONTH VALIDATION
  // ==================================================

  // TC-DATE-008
  it.each(['2026-00', '2026-13', '2026-99', '2026-00-01', '2026-13-01', '2026-99-01'])(
    'rejects invalid month in "%s"',
    (input) => {
      expect(formatDate(input)).toBe('Unknown date')
    },
  )

  // ==================================================
  // A.7. INVALID DAY VALIDATION
  // ==================================================

  // TC-DATE-009
  it.each([
    '2026-01-00',
    '2026-01-32',
    '2026-01-99',
    '2026-02-30',
    '2024-02-30',
    '2026-04-31',
    '2026-06-31',
    '2026-09-31',
    '2026-11-31',
  ])('rejects invalid calendar day in "%s"', (input) => {
    expect(formatDate(input)).toBe('Unknown date')
  })

  // ==================================================
  // A.8. EMPTY AND UNSUPPORTED INPUT
  // ==================================================

  // TC-DATE-010
  it.each(['', ' ', '   ', '\t', '\n'])(
    'returns the fallback for empty or whitespace-only input "%s"',
    (input) => {
      expect(formatDate(input)).toBe('Unknown date')
    },
  )

  // TC-DATE-011
  it.each([
    'invalid',
    'Present',
    'Unknown date',
    '202',
    '20260',
    '26',
    '2026-1',
    '2026-01-1',
    '2026-1-01',
    '2026-',
    '2026-01-',
    '2026/01',
    '2026/01/01',
    '01/01/2026',
    '01-01-2026',
    'December 2026',
    '2026 12 18',
    '2026 -12',
    '2026- 12',
    '2026-12- 18',
    '2026-12-18T00:00:00Z',
    '2026-12-18T00:00:00+07:00',
    '+2026',
    '-2026',
    '2026.12',
  ])('rejects unsupported date format "%s"', (input) => {
    expect(formatDate(input)).toBe('Unknown date')
  })

  // ==================================================
  // A.9. UTC DATE BOUNDARIES
  // ==================================================

  // TC-DATE-012
  it.each([
    ['2025-12-31', 'Dec 31, 2025'],
    ['2026-01-01', 'Jan 1, 2026'],
    ['2026-03-01', 'Mar 1, 2026'],
    ['2026-12-01', 'Dec 1, 2026'],
  ])('preserves the calendar date at UTC boundary "%s"', (input, expected) => {
    expect(formatDate(input)).toBe(expected)
  })
})

// ==================================================
// B. DATE RANGE FORMATTING
// ==================================================

describe('formatDateRange', () => {
  // ==================================================
  // B.1. COMPLETED DATE RANGES
  // ==================================================

  // TC-DATE-RANGE-001
  it.each([
    ['2021', '2026', '2021 – 2026'],
    ['2025-01', '2025-12', 'Jan 2025 – Dec 2025'],
    ['2026-01-01', '2026-12-31', 'Jan 1, 2026 – Dec 31, 2026'],
    ['2026', '2026', '2026 – 2026'],
    ['2026-06', '2026-06', 'Jun 2026 – Jun 2026'],
    ['2026-12-18', '2026-12-18', 'Dec 18, 2026 – Dec 18, 2026'],
  ])('formats completed range "%s" to "%s"', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected)
  })

  // ==================================================
  // B.2. MIXED DATE PRECISION
  // ==================================================

  // TC-DATE-RANGE-002
  it.each([
    ['2021', '2026-12', '2021 – Dec 2026'],
    ['2025-01', '2026', 'Jan 2025 – 2026'],
    ['2025-01', '2026-12-18', 'Jan 2025 – Dec 18, 2026'],
    ['2025-01-01', '2026-12', 'Jan 1, 2025 – Dec 2026'],
    ['2025', '2026-12-18', '2025 – Dec 18, 2026'],
    ['2025-01-01', '2026', 'Jan 1, 2025 – 2026'],
  ])('preserves mixed precision from "%s" to "%s"', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected)
  })

  // ==================================================
  // B.3. ONGOING DATE RANGES
  // ==================================================

  // TC-DATE-RANGE-003
  it.each([
    ['2026', '2026 – Present'],
    ['2026-01', 'Jan 2026 – Present'],
    ['2026-01-15', 'Jan 15, 2026 – Present'],
    [' 2026-12 ', 'Dec 2026 – Present'],
  ])('formats an ongoing range starting at "%s"', (start, expected) => {
    expect(formatDateRange(start, null)).toBe(expected)
  })

  // ==================================================
  // B.4. INPUT NORMALIZATION
  // ==================================================

  // TC-DATE-RANGE-004
  it.each([
    [' 2021 ', ' 2026 ', '2021 – 2026'],
    ['\t2025-01', '2025-12\n', 'Jan 2025 – Dec 2025'],
    [' 2026-01-01 ', ' 2026-12-31 ', 'Jan 1, 2026 – Dec 31, 2026'],
  ])('normalizes whitespace in range "%s" to "%s"', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected)
  })

  // ==================================================
  // B.5. INVALID DATE RANGE VALUES
  // ==================================================

  // TC-DATE-RANGE-005
  it.each([
    ['invalid', '2026', 'Unknown date – 2026'],
    ['2026', 'invalid', '2026 – Unknown date'],
    ['invalid', 'invalid', 'Unknown date – Unknown date'],
    ['', '2026', 'Unknown date – 2026'],
    ['2026', '', '2026 – Unknown date'],
    ['2026', '   ', '2026 – Unknown date'],
    ['2026-13', '2026-12', 'Unknown date – Dec 2026'],
    ['2026-01', '2026-02-30', 'Jan 2026 – Unknown date'],
  ])('handles invalid values in range "%s" to "%s"', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected)
  })

  // TC-DATE-RANGE-006
  it.each(['invalid', '', '   ', '2026-13', '2025-02-29'])(
    'handles invalid start date "%s" in an ongoing range',
    (start) => {
      expect(formatDateRange(start, null)).toBe('Unknown date – Present')
    },
  )

  // ==================================================
  // B.6. RANGE FORMATTING CONTRACT
  // ==================================================

  // TC-DATE-RANGE-007
  it('treats only null as an ongoing end date', () => {
    expect(formatDateRange('2026', null)).toBe('2026 – Present')
    expect(formatDateRange('2026', '')).toBe('2026 – Unknown date')
    expect(formatDateRange('2026', 'Present')).toBe('2026 – Unknown date')
  })

  // TC-DATE-RANGE-008
  it('uses an en dash surrounded by spaces as the range separator', () => {
    expect(formatDateRange('2021', '2026')).toBe('2021 \u2013 2026')
  })

  // TC-DATE-RANGE-009
  it('preserves the supplied date order without chronological validation', () => {
    expect(formatDateRange('2026', '2021')).toBe('2026 – 2021')
  })
})
