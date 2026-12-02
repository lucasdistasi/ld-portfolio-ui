export function createUuidV7(now = Date.now()): string {
  const bytes = new Uint8Array(16);
  const randomBytes = globalThis.crypto.getRandomValues(new Uint8Array(10));
  let timestamp = now;

  for (let index = 5; index >= 0; index -= 1) {
    bytes[index] = timestamp % 256;
    timestamp = Math.floor(timestamp / 256);
  }

  bytes[6] = 0x70 | (randomBytes[0] & 0x0f);
  bytes[7] = randomBytes[1];
  bytes[8] = 0x80 | (randomBytes[2] & 0x3f);
  bytes.set(randomBytes.subarray(3), 9);

  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
