import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'node:crypto';
import { randomUUID } from 'node:crypto';

export interface AccessTokenPayload {
  userId: string;
  tenantId: string;
  role: string;
}

export interface AccessToken {
  token: string;
  expiresAt: Date;
}

export interface RefreshTokenData {
  id: string;
  rawToken: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
}

export interface Temp2FATokenPayload {
  userId: string;
  tenantId: string;
  role: string;
}

export interface TokenService {
  generateAccessToken(payload: AccessTokenPayload): AccessToken;
  verifyAccessToken(token: string): AccessTokenPayload | null;
  generateRefreshToken(familyId?: string): RefreshTokenData;
  hashToken(raw: string): string;
  generate2FATempToken(payload: Temp2FATokenPayload): string;
  verify2FATempToken(token: string): Temp2FATokenPayload | null;
}

export class HmacTokenService implements TokenService {
  private readonly accessTokenSecret: string;
  private readonly accessTokenTtlSeconds: number;
  private readonly refreshTokenTtlSeconds: number;

  constructor(options: {
    accessTokenSecret: string;
    accessTokenTtlSeconds?: number;
    refreshTokenTtlSeconds?: number;
  }) {
    this.accessTokenSecret = options.accessTokenSecret;
    this.accessTokenTtlSeconds = options.accessTokenTtlSeconds ?? 900; // 15 min
    this.refreshTokenTtlSeconds = options.refreshTokenTtlSeconds ?? 60 * 60 * 24 * 7; // 7 days
  }

  generateAccessToken(payload: AccessTokenPayload): AccessToken {
    return this.issue(payload, 'AT', this.accessTokenTtlSeconds);
  }
  private issue(payload: AccessTokenPayload, typ: string, ttl: number): AccessToken {
    const token = jwt.sign(
      { sub: payload.userId, tid: payload.tenantId, rol: payload.role, jti: randomUUID() },
      this.accessTokenSecret,
      { algorithm: 'HS256', header: { alg: 'HS256', typ }, expiresIn: ttl },
    );
    return { token, expiresAt: new Date((jwt.decode(token) as jwt.JwtPayload).exp! * 1000) };
  }
  verifyAccessToken(token: string) {
    return this.read(token, 'AT');
  }
  private read(token: string, purpose: string): AccessTokenPayload | null {
    try {
      const { header, payload: body } = jwt.verify(token, this.accessTokenSecret, {
        algorithms: ['HS256'],
        complete: true,
      });
      if (
        header.typ !== purpose ||
        typeof body === 'string' ||
        typeof body.exp !== 'number' ||
        typeof body.sub !== 'string' ||
        !body.sub ||
        typeof body.tid !== 'string' ||
        !body.tid ||
        typeof body.rol !== 'string' ||
        !body.rol
      )
        return null;
      return {
        userId: body.sub,
        tenantId: body.tid,
        role: body.rol,
      };
    } catch {
      return null;
    }
  }

  generateRefreshToken(familyId?: string): RefreshTokenData {
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + this.refreshTokenTtlSeconds * 1000);

    return {
      id: randomUUID(),
      rawToken,
      tokenHash,
      familyId: familyId ?? randomUUID(),
      expiresAt,
    };
  }

  hashToken(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }

  generate2FATempToken(payload: Temp2FATokenPayload): string {
    return this.issue(payload, '2FA_TEMP', 300).token;
  }
  verify2FATempToken(token: string) {
    return this.read(token, '2FA_TEMP');
  }
}
