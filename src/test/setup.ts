import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { server } from './server';

vi.mock('recharts', async (importOriginal) => {
  const recharts = await importOriginal<typeof import('recharts')>();
  const { disableRechartsAnimations } = await import('./disableRechartsAnimations');

  return {
    ...disableRechartsAnimations(recharts),
    AreaChart: () => null,
    PieChart: () => null,
  };
});

if (typeof globalThis.localStorage === 'undefined') {
  const entries = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      get length() {
        return entries.size;
      },
      clear: () => entries.clear(),
      getItem: (key: string) => entries.get(key) ?? null,
      key: (index: number) => [...entries.keys()][index] ?? null,
      removeItem: (key: string) => entries.delete(key),
      setItem: (key: string, value: string) => entries.set(String(key), String(value)),
    } satisfies Storage,
  });
}

Object.defineProperties(Element.prototype, {
  hasPointerCapture: { value: () => false, configurable: true },
  releasePointerCapture: { value: () => undefined, configurable: true },
  setPointerCapture: { value: () => undefined, configurable: true },
});

if (!HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => undefined;
}

class ResizeObserverMock implements ResizeObserver {
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element, _options?: ResizeObserverOptions) {
    const rect = target.getBoundingClientRect();
    const width = rect.width || 320;
    const height = rect.height || 200;

    Object.defineProperties(target, {
      clientWidth: { configurable: true, value: width },
      clientHeight: { configurable: true, value: height },
    });

    const size = { inlineSize: width, blockSize: height };
    const contentRect = {
      x: rect.x,
      y: rect.y,
      width,
      height,
      top: rect.top,
      right: rect.left + width,
      bottom: rect.top + height,
      left: rect.left,
      toJSON: () => ({}),
    } as DOMRectReadOnly;
    const entry = {
      target,
      contentRect,
      borderBoxSize: [size],
      contentBoxSize: [size],
      devicePixelContentBoxSize: [size],
    } satisfies ResizeObserverEntry;

    this.callback([entry], this);
  }

  unobserve(_target: Element) {}

  disconnect() {}

  takeRecords(): ResizeObserverEntry[] {
    return [];
  }
}

vi.stubGlobal('ResizeObserver', ResizeObserverMock);

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
