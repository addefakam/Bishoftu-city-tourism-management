// Outbound links to hotels' own websites.
//
// Every "Visit website" / "Book direct" button goes through here so the
// hotel can see in its analytics that the visitor came from the official
// city tourism site (utm_source=visitbishoftu).

export function hotelWebsiteUrl(website: string | null | undefined, campaign = 'hotel_directory'): string | null {
  if (!website || !website.trim()) return null
  const raw = website.trim()
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    if (!url.searchParams.has('utm_source')) {
      url.searchParams.set('utm_source', 'visitbishoftu')
      url.searchParams.set('utm_medium', 'referral')
      url.searchParams.set('utm_campaign', campaign)
    }
    return url.toString()
  } catch {
    return null
  }
}

export function hotelDisplayDomain(website: string | null | undefined): string | null {
  const href = hotelWebsiteUrl(website)
  if (!href) return null
  return new URL(href).hostname.replace(/^www\./, '')
}
