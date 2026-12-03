import { config } from 'dotenv';
config();

export const env = {
  PORT: Number(process.env.PORT),
  DB_URI: String(process.env.DB_URI),
  BASE_URL: String(process.env.BASE_URL),
  FILE_PATH: String(process.env.FILE_PATH),

  SUPERADMIN: {
    PHONE: String(process.env.SUPERADMIN_PHONE),
    EMAIL: String(process.env.SUPERADMIN_EMAIL),
    PASSWORD: String(process.env.SUPERADMIN_PASSWORD),
    BIRTHDATE: String(process.env.SUPERADMIN_BIRTHDATE)
  },
}