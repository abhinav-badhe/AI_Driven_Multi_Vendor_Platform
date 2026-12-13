import jwt from 'jsonwebtoken';

export interface AuthActor {
  userId: string;
  tenantId: string;
  role: 'ADMINISTRATOR' | 'MERCHANT' | 'CUSTOMER';
}

export type VerifiedActor = AuthActor;

export interface ITokenVerifier {
  verifyToken(token: string): Promise<AuthActor | null> | AuthActor | null;
}

/**
 * Verifies standard HMAC-SHA256 access tokens issued by the monolith Identity service
 * without making database queries to users or tenant_memberships tables.
 */
export class HmacTokenVerifier implements ITokenVerifier {
  constructor(private readonly secret: string) {
    if (!secret || secret.length < 16) {
      throw new Error('HmacTokenVerifier requires a secret of at least 16 characters');
    }
  }

  verifyToken(token: string): AuthActor | null {
    try {
      const { header, payload: body } = jwt.verify(token, this.secret, {
        algorithms: ['HS256'],
        complete: true,
      });
      if (
        header.typ !== 'AT' ||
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
      const role = body.rol as 'ADMINISTRATOR' | 'MERCHANT' | 'CUSTOMER';
      if (!['ADMINISTRATOR', 'MERCHANT', 'CUSTOMER'].includes(role)) {
        return null;
      }

      return {
        userId: body.sub,
        tenantId: body.tid,
        role,
      };
    } catch {
      return null;
    }
  }
}
