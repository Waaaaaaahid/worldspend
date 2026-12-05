export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function sanitizePlainText(input: string, maxLength = 500): string {
  return input
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

// Recursively strips MongoDB operator keys ($where, $gt, etc.) from untrusted objects
export function stripMongoOperators<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripMongoOperators(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      clean[k] = stripMongoOperators(v);
    }
    return clean as T;
  }
  return value;
}
