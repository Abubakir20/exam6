import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { env } from '../../config';
import { IPayload } from '../../core/interface/IPayload.interface';

export class Token {
  private static readonly jwt = new JwtService();

  static async getAccessToken(payload: IPayload): Promise<string> {
    return this.jwt.signAsync(payload, {
      secret: env.TOKEN.ACCESS_KEY,
      expiresIn: env.TOKEN.ACCESS_TIME as JwtSignOptions['expiresIn'],
    });
  }

  static getExpiration(token: string): Date | undefined {
    const payload = this.jwt.decode<{ exp?: number } | null>(token);
    return payload?.exp ? new Date(payload.exp * 1000) : undefined;
  }

  static async verifyToken(token: string): Promise<IPayload> {
    try {
      const verifiedData = await this.jwt.verifyAsync(token, {
        secret: env.TOKEN.ACCESS_KEY,
      });
      return verifiedData;
    } catch (error) {
      throw new UnauthorizedException('Token is invalid or expired');
    }
  }
}
