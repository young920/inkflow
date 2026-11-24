import { match as matchLocale } from "@formatjs/intl-localematcher"
import Negotiator from "negotiator"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { i18n } from "@/lib/i18n/config"

// Locale negotiation previously done by proxy.ts (middleware). OpenNext Cloudflare
// does not support Node-runtime proxy, so the redirect happens in this root page.
export default async function RootPage() {
    const headerList = await headers()

    // Negotiator expects a plain object of headers
    const negotiatorHeaders: Record<string, string> = {}
    headerList.forEach((value, key) => {
        negotiatorHeaders[key] = value
    })

    // Default locale first so wildcard/absent Accept-Language resolves to it
    const locales: string[] = [
        i18n.defaultLocale,
        ...i18n.locales.filter((l) => l !== i18n.defaultLocale),
    ]
    const languages = new Negotiator({
        headers: negotiatorHeaders,
    }).languages(locales)
    const locale = matchLocale(languages, locales, i18n.defaultLocale)

    redirect(`/${locale}`)
}
