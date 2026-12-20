import type { Politeness, Verification } from '../data/types'

export const POLITENESS_LABEL: Record<Politeness, string> = {
  casual: 'Locker',
  neutral: 'Floskel',
  polite: 'Höflich',
  honorific: 'Service-Keigo',
}

export const VERIFICATION_LABEL: Record<Verification, { label: string; tone: 'forest' | 'stone' | 'terra'; text: string }> = {
  reference: { label: 'Referenz geprüft', tone: 'forest', text: 'Gegen eine benannte Referenz geprüft.' },
  common: { label: 'Etablierter Gebrauch', tone: 'stone', text: 'Weit verbreiteter Alltagsgebrauch, redaktionell geprüft – nicht extern abgeglichen und nicht muttersprachlich verifiziert.' },
  review: { label: 'Prüfung empfohlen', tone: 'terra', text: 'Plausibel, aber Formulierung oder Nuance sollte muttersprachlich geprüft werden.' },
}
