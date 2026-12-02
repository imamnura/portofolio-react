/** True only for absolute http(s) URLs; placeholders like "#" never count as a live link. */
export function isLiveUrl(url: string): boolean {
  return /^https?:\/\/\S+$/i.test(url.trim());
}
