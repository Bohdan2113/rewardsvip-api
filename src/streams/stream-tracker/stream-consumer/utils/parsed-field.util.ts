export function parseFields(keyValue: string[]): Record<string, string> {
  const object: Record<string, string> = {};

  for (let i = 0; i < keyValue.length; i += 2) {
    object[keyValue[i]] = keyValue[i + 1];
  }

  return object;
}
