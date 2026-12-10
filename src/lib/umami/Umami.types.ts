/** A property value Umami records with an event; an `undefined` one is dropped when sent. */
export type UmamiEventValue = string | number | boolean | null | undefined

export type UmamiEventData = Record<string, UmamiEventValue>

export interface UmamiSendPayloadPayload {
  website: string
  url?: string
  referrer?: string
  hostname?: string
  language?: string
  screen?: string
  title?: string
  name?: string
  data?: UmamiEventData
}

export interface UmamiSendPayload {
  payload: UmamiSendPayloadPayload
  type: 'event'
}

export interface TrackFunction {
  (): void
  (eventName: string): void
  (data: UmamiEventData): void
  (eventName: string, data: UmamiEventData): void
  (fn: (data: UmamiEventData) => UmamiEventData): void
}
