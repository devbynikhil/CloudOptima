import { prisma } from "../db/client";

export async function getProfile(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true },
  });
}

export async function updateProfile(
  id: string,
  data: { name?: string | null },
) {
  return prisma.user.update({ where: { id }, data });
}
