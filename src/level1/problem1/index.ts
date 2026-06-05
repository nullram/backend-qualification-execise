export type Value = string | number | boolean | null | undefined |
  Date | Buffer | Map<unknown, unknown> | Set<unknown> |
  Array<Value> | { [key: string]: Value };

/**
 * Transforms JavaScript scalars and objects into JSON
 * compatible objects.
 */
export function serialize(value: Value): unknown {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (value instanceof Date) {
    return { __t: 'Date', __v: value.getTime() };
  }

  if (Buffer.isBuffer(value)) {
    return { __t: 'Buffer', __v: Array.from(value) };
  }

  if (value instanceof Set) {
    return { __t: 'Set', __v: Array.from(value).map(item => serialize(item as Value)) };
  }

  if (value instanceof Map) {
    return {
      __t: 'Map',
      __v: Array.from(value.entries()).map(([k, v]) => [serialize(k as Value), serialize(v as Value)]),
    };
  }

  if (Array.isArray(value)) {
    return value.map(item => serialize(item));
  }

  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value)) {
    result[key] = serialize(val as Value);
  }
  return result;
}

/**
 * Transforms JSON compatible scalars and objects into JavaScript
 * scalar and objects.
 */
export function deserialize<T = unknown>(value: unknown): T {
  if (value === null || typeof value !== 'object') {
    return value as T;
  }

  if (Array.isArray(value)) {
    return value.map(item => deserialize(item)) as T;
  }

  const obj = value as { __t?: string; __v?: any; [key: string]: any };

  if (obj.__t !== undefined && obj.__v !== undefined) {
    switch (obj.__t) {
      case 'Date': return new Date(obj.__v) as T;
      case 'Buffer': return Buffer.from(obj.__v) as T;
      case 'Set': return new Set(obj.__v.map((item: unknown) => deserialize(item))) as T;
      case 'Map': return new Map(obj.__v.map(([k, v]: [unknown, unknown]) => [deserialize(k), deserialize(v)])) as T;
    }
  }

  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    result[key] = deserialize(val);
  }

  return result as T;
}
