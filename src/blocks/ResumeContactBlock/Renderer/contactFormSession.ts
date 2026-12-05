export type ContactFormValues = {
  name: string
  email: string
  message: string
}

export const EMPTY_CONTACT_FORM_VALUES: ContactFormValues = {
  name: '',
  email: '',
  message: '',
}

/** A sent message, kept for the browser session so a reload still shows it as sent. */
export type SentContactForm = {
  values: ContactFormValues
}

const STORAGE_KEY = 'contact-form:sent'

const listeners = new Set<() => void>()

type CachedSnapshot = {
  raw: string | null
  value: SentContactForm | null
}

// the parsed entry per raw string, so `getSnapshot` returns the same object until it changes
let cached: CachedSnapshot = { raw: null, value: null }

const read = (): string | null => {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    // storage blocked (privacy mode, sandboxed frame): the form simply forgets
    return null
  }
}

const parse = (raw: string | null): SentContactForm | null => {
  if (!raw) return null

  try {
    // SAFETY: only `write` stores under this key; a foreign or broken value fails the check below
    const { values } = JSON.parse(raw) as Partial<SentContactForm>

    return values ? { values: { ...EMPTY_CONTACT_FORM_VALUES, ...values } } : null
  } catch {
    return null
  }
}

const write = (value: SentContactForm | null) => {
  try {
    if (value) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    else window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // see `read`
  }

  listeners.forEach((listener) => listener())
}

/** `useSyncExternalStore` source for the sent message of this session. */
export const sentContactFormStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener)

    return () => listeners.delete(listener)
  },
  getSnapshot: (): SentContactForm | null => {
    const raw = read()

    if (raw !== cached.raw) cached = { raw, value: parse(raw) } satisfies CachedSnapshot

    return cached.value
  },
  // the server never knows the session, so the form renders empty and unlocked there
  getServerSnapshot: (): SentContactForm | null => null,
  markSent: (values: ContactFormValues) => write({ values }),
  clear: () => write(null),
}
