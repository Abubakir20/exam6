import type { CookieOptions, Response } from 'express';
import { env } from '../../config';
import { Token } from '../../infrastructure/lib/Token';

export const ACCESS_COOKIE = 'accessToken';

const options: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.IS_PRODUCTION,
  path: '/',
};

export function setAuthCookie(res: Response, token: string) {
  res.cookie(ACCESS_COOKIE, token, {
    ...options,
    expires: Token.getExpiration(token),
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(ACCESS_COOKIE, options);
}
