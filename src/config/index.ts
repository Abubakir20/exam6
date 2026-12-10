import { config } from 'dotenv';
config();

export const env = {
  PORT: Number(process.env.PORT),
  DB_URI: String(process.env.DB_URI),
  REDIS_URL: String(process.env.REDIS_URL),
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  CLIENT_URL: process.env.CLIENT_URL ?? 'http://localhost:5173',
  BASE_URL: String(process.env.BASE_URL),
  FILE_PATH: String(process.env.FILE_PATH),

  SUPERADMIN: {
    PHONE: String(process.env.SUPERADMIN_PHONE),
    EMAIL: String(process.env.SUPERADMIN_EMAIL),
    PASSWORD: String(process.env.SUPERADMIN_PASSWORD),
    BIRTHDATE: String(process.env.SUPERADMIN_BIRTHDATE)
  },

  TOKEN: {
    ACCESS_KEY: String(process.env.ACCESS_TOKEN_KEY),
    ACCESS_TIME: String(process.env.ACCESS_TOKEN_TIME),
  },
}
