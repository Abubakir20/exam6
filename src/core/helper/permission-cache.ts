import { PrismaService } from '../../config/database/prisma.service';

export const PERMISSIONS_TTL = 60 * 30;

export function permissionsKey(userId: number) {
  return `permissions:${userId}`;
}

export async function getUserPermissions(db: PrismaService, userId: number) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        include: {
          roles: {
            include: {
              rolePermissions: {
                include: { permissions: true },
              },
            },
          },
        },
      },
    },
  });

  const permissions = new Set<string>();
  if (!user) {
    return permissions;
  }

  for (const userRole of user.userRoles) {
    for (const rolePermission of userRole.roles.rolePermissions) {
      const { resource, action } = rolePermission.permissions;
      permissions.add(`${resource}:${action}`);
    }
  }

  return permissions;
}
