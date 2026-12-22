import {
  ReadableStream as NodeReadableStream,
  TransformStream as NodeTransformStream,
  WritableStream as NodeWritableStream,
} from 'node:stream/web';

Object.assign(globalThis, {
  ReadableStream: globalThis.ReadableStream ?? NodeReadableStream,
  TransformStream: globalThis.TransformStream ?? NodeTransformStream,
  WritableStream: globalThis.WritableStream ?? NodeWritableStream,
});
