export function isInstagramInAppBrowser(userAgent: string): boolean {
  return /Instagram/i.test(userAgent);
}

export function isAppleMobile(userAgent: string): boolean {
  return /iPad|iPhone|iPod/i.test(userAgent);
}
