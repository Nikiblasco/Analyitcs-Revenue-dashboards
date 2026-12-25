/** Names up to this length are always shown in full. */
const LONG = 48;

/** True for a food, drink or room name that is cut to two lines in lists. */
export function isLongName(name: string): boolean {
  return name.length > LONG;
}
