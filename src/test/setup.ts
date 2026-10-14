import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

Object.defineProperties(Element.prototype, {
  hasPointerCapture: { value: () => false, configurable: true },
  releasePointerCapture: { value: () => undefined, configurable: true },
  setPointerCapture: { value: () => undefined, configurable: true },
});

if (!HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => undefined;
}

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
