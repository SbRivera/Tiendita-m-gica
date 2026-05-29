import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || '4000', 10),
  db: {
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '3306', 10),
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    name:     process.env.DB_NAME     || 'tiendita_magica',
  },
  uploadsDir: process.env.UPLOADS_DIR || 'uploads',
  appUrl:     process.env.APP_URL     || 'http://localhost:4000',
};
