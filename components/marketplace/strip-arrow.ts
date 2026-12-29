/**
 * Some link labels carry a text arrow ("View all →") while the link also draws a chevron icon
 * that mirrors in RTL. Drop the text arrow so only one shows, pointing the right way.
 */
export function stripArrow(label: string): string {
  return label.replace(/\s*[→←↗]\s*$/u, "");
}
