import { it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { HmacTokenService } from '../src/modules/identity/internal/token-service.js';
it('separates standard access signatures from temporary challenges and expired tokens', () => {
  const accessTokenSecret = 'isolated-test-signing-only';
  const service = new HmacTokenService({ accessTokenSecret });
  const actor = { userId: 'buyer', tenantId: 'local', role: 'CUSTOMER' };
  const access = service.generateAccessToken(actor).token;
  const temp = service.generate2FATempToken(actor);
  expect(jwt.verify(access, accessTokenSecret, { algorithms: ['HS256'] })).toMatchObject({
    sub: 'buyer',
    tid: 'local',
  });
  expect(service.verifyAccessToken(temp)).toBeNull();
  expect(service.verify2FATempToken(access)).toBeNull();
  expect(service.verify2FATempToken(temp)).toEqual(actor);
  expect(
    service.verifyAccessToken(
      new HmacTokenService({ accessTokenSecret, accessTokenTtlSeconds: -1 }).generateAccessToken(
        actor,
      ).token,
    ),
  ).toBeNull();
});
