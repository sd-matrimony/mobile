import { useCallback, useSyncExternalStore } from "react"

import { defaultLocale, locales, type localeT } from "@/utils/enums"
import { getStoredLocale, setStoredLocale } from "@/utils/storage"
import { queryClient } from "@/lib/query-client"

import enCore from "@/i18n/messages/en/core.json"
import enAuth from "@/i18n/messages/en/auth.json"
import enUser from "@/i18n/messages/en/user.json"
import taCore from "@/i18n/messages/ta/core.json"
import taAuth from "@/i18n/messages/ta/auth.json"
import taUser from "@/i18n/messages/ta/user.json"

type messagesT = { [key: string]: string | messagesT }
type valuesT = Record<string, string | number>

const messages: Record<localeT, messagesT> = {
  en: { ...enCore, ...enAuth, ...enUser },
  ta: { ...taCore, ...taAuth, ...taUser },
}

function readStoredLocale(): localeT {
  const stored = getStoredLocale()
  return locales.includes(stored as localeT) ? (stored as localeT) : defaultLocale
}

let currentLocale: localeT = readStoredLocale()
const listeners = new Set<() => void>()

export function getLocale(): localeT {
  return currentLocale
}

export function setLocale(locale: localeT) {
  if (locale === currentLocale) return
  currentLocale = locale
  setStoredLocale(locale)
  listeners.forEach(listener => listener())
  queryClient.invalidateQueries()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useLocale(): localeT {
  return useSyncExternalStore(subscribe, getLocale, getLocale)
}

function lookup(tree: messagesT, path: string): string | undefined {
  let node: string | messagesT | undefined = tree
  for (const part of path.split(".")) {
    if (!node || typeof node === "string") return undefined
    node = node[part]
  }
  return typeof node === "string" ? node : undefined
}

function interpolate(text: string, values?: valuesT) {
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, (match, key: string) => key in values ? String(values[key]) : match)
}

export function translate(locale: localeT, key: string, values?: valuesT): string {
  const text = lookup(messages[locale], key) ?? lookup(messages[defaultLocale], key) ?? key
  return interpolate(text, values)
}

export function useTranslations(namespace?: string) {
  const locale = useLocale()

  return useCallback(
    (key: string, values?: valuesT) => translate(locale, namespace ? `${namespace}.${key}` : key, values),
    [locale, namespace]
  )
}
