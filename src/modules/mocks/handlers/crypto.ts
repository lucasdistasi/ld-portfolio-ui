import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import type { PlatformType } from '@/modules/crypto/types/requests/platformRequest.ts';
import { cryptoPlatforms } from '../data/crypto.ts';

const api = env.api.cryptoBalanceTrackerApiBaseUrl;
const allowedPlatformTypes: PlatformType[] = ['HOT_WALLET', 'COLD_WALLET', 'CEX', 'DEX'];
const platformNamePattern = /^[A-Za-z0-9 ]+$/;

function problemResponse(status: number, title: string, detail: string, errors: string[]) {
  return HttpResponse.json(
    {
      type: 'about:blank',
      title,
      status,
      detail,
      errors,
    },
    {
      status,
      headers: { 'Content-Type': 'application/problem+json' },
    },
  );
}

function badRequest(detail: string, errors = [detail]) {
  return problemResponse(400, 'Bad Request', detail, errors);
}

export const cryptoHandlers = [
  http.get(`${api}/v1/platforms`, () => HttpResponse.json(cryptoPlatforms)),
  http.post(`${api}/v1/platforms`, async ({ request }) => {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return badRequest('Malformed JSON syntax');
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return badRequest('JSON structure does not match expected type');
    }

    const requestBody = body as Record<string, unknown>;
    const type = requestBody.type;
    if (!Object.hasOwn(requestBody, 'type') || type == null) {
      return badRequest('JSON structure does not match expected type');
    }

    if (typeof type !== 'string' || !allowedPlatformTypes.includes(type as PlatformType)) {
      const invalidTypeValue = typeof type === 'string' ? type : (JSON.stringify(type) ?? 'unknown');
      const message = `Value '${invalidTypeValue}' is not valid for field 'type'. Allowed values: ${allowedPlatformTypes.join(', ')}`;
      return badRequest(message);
    }

    const requestName = requestBody.name;
    const name = typeof requestName === 'string' ? requestName.trim().replace(/ +/g, ' ') : requestName;
    if (name == null) {
      return badRequest('Validation failed for request body', ['Platform name cannot be null or blank']);
    }

    if (typeof name !== 'string') {
      return badRequest('JSON structure does not match expected type');
    }

    const nameErrors: string[] = [];

    if (name.length === 0) {
      nameErrors.push('Platform name cannot be null or blank');
    }

    if (name.length < 1 || name.length > 64) {
      nameErrors.push('Platform name must be between 1 and 64 characters');
    }

    if (!platformNamePattern.test(name)) {
      nameErrors.push('Platform name contains invalid characters');
    }

    if (nameErrors.length > 0) {
      return badRequest('Validation failed for request body', nameErrors.sort());
    }

    const normalizedName = name;
    const existingPlatform = cryptoPlatforms.find(
      (platform) => platform.name.toUpperCase() === normalizedName.toUpperCase(),
    );

    if (existingPlatform) {
      const message = `Platform with name '${existingPlatform.name.toUpperCase()}' already exists`;
      return problemResponse(409, 'Conflict', message, [message]);
    }

    const createdPlatform = {
      id: crypto.randomUUID(),
      name: normalizedName.toUpperCase(),
      type,
    };

    return HttpResponse.json(createdPlatform, { status: 201 });
  }),
];
