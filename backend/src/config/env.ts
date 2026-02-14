import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl:
    process.env.DATABASE_URL ||
    "postgresql://cloudoptima:cloudoptima@localhost:5432/cloudoptima",
  jwtSecret: process.env.JWT_SECRET || "super-secret",
  encryptionKey:
    process.env.ENCRYPTION_KEY || "0123456789abcdef0123456789abcdef",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
};
