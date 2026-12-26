import { describe, expect, it } from 'vitest';
import { createUuidV7 } from './createUuidV7';

describe('createUuidV7', () => {
  it('creates a UUID with version 7 and the RFC variant', () => {
    const uuid = createUuidV7();
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
