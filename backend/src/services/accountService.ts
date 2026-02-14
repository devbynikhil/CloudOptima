import { prisma } from "../db/client";
import { encrypt } from "../utils/crypto";

export async function listAccounts(userId: string) {
  return prisma.cloudAccount.findMany({ where: { userId } });
}

export async function createAccount(
  userId: string,
  provider: string,
  name: string,
  credentials: unknown,
) {
  return prisma.cloudAccount.create({
    data: {
      userId,
      provider,
      name,
      credentials: encrypt(JSON.stringify(credentials)),
    },
  });
}

export async function updateAccount(
  id: string,
  name?: string,
  credentials?: unknown,
) {
  return prisma.cloudAccount.update({
    where: { id },
    data: {
      name,
      credentials: credentials
        ? encrypt(JSON.stringify(credentials))
        : undefined,
    },
  });
}

export async function deleteAccount(id: string) {
  return prisma.cloudAccount.delete({ where: { id } });
}
