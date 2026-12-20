import { useEffect, useState } from 'react'

export interface Route {
  path: string
  parts: string[]
  query: URLSearchParams
}

function parse(): Route {
  const raw = (window.location.hash.replace(/^#/, '') || '/today').split('#')[0]
  const [p, q = ''] = raw.split('?')
  const path = p.startsWith('/') ? p : `/${p}`
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(q) }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parse)
  useEffect(() => {
    const on = () => {
      setRoute(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function navigate(to: string) {
  window.location.hash = to
}

export function href(to: string) {
  return `#${to}`
}

/*
 * Zurück-Knopf im Kopf der App. Eine Seite kann ihn übernehmen (z. B. die
 * Lektion: erst Schritt für Schritt zurück, dann zur Übersicht).
 */
let backHandler: (() => boolean) | null = null

/** Handler gibt true zurück, wenn er das Zurück selbst erledigt hat. */
export function useBackHandler(fn: (() => boolean) | null) {
  useEffect(() => {
    backHandler = fn
    return () => {
      if (backHandler === fn) backHandler = null
    }
  }, [fn])
}

export function goBack(fallback: string) {
  if (backHandler?.()) return
  navigate(fallback)
}

/** Übergeordnete Seite einer Route, oder null für die Hauptseiten. */
export function parentOf(parts: string[]): string | null {
  const [section, a, b] = parts
  if (section === 'lesson' || section === 'guide') return '/learn'
  if (section === 'practice' && b) return `/practice/${a}`
  if (section === 'practice' && a) return '/practice'
  if (section === 'phrases' && a) return '/phrases'
  if (section === 'settings') return '/today'
  return null
}
