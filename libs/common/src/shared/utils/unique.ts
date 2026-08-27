export function uniqueByProps<T extends Record<string, any>>(arr: T[], props: Array<keyof T>): T[] {
  const seen = new Set<string>();
  return arr.filter((item) => {
    const key = props.map((p) => item[p]).join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
