export const BilingualLanguageMap = {
  German: 'de',
  English: 'en',
} as const

export type BilingualLanguageMap = typeof BilingualLanguageMap

export type BilingualLanguageMapKey = keyof BilingualLanguageMap & string

export type BilingualLanguageMapValue = BilingualLanguageMap[BilingualLanguageMapKey] & string

export const BilingualLanguageLabel = {
  [BilingualLanguageMap.English]: 'English',
  [BilingualLanguageMap.German]: 'German',
} as const

export type BilingualLanguageLabel = typeof BilingualLanguageLabel

export type BilingualLanguageLabelKey = keyof BilingualLanguageLabel

export type BilingualLanguageLabelValue = BilingualLanguageLabel[BilingualLanguageLabelKey]

/** A content language (`'en' | 'de'`); the one definition every module imports. */
export type BilingualLanguage = BilingualLanguageMapValue
