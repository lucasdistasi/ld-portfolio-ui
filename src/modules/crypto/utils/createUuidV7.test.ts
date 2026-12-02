import { describe, expect, it } from 'vitest';
import { createUuidV7 } from './createUuidV7';

describe('createUuidV7', () => {
  it('creates a UUID with version 7, RFC 4122 variant, and the supplied timestamp', () => {
    const uuid = createUuidV7(1_762_000_000_123);
    const [timeHigh, timeLow, versionAndRandom, variantAndRandom] = uuid.split('-');

    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(`${timeHigh}${timeLow}`).toBe((1_762_000_000_123).toString(16).padStart(12, '0'));
    expect(versionAndRandom).toHaveLength(4);
    expect(variantAndRandom).toHaveLength(4);
  });
});
