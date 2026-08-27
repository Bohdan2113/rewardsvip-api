import bcrypt from 'bcrypt';
import { ConfigService } from '../../../libs/common/src';
import { AdminPermission, UserReference, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertUsers(prisma: PrismaTransaction, config: ConfigService) {
  if (await prisma.user.count()) {
    return;
  }

  await prisma.user.upsert({
    select: { id: true },
    where: { id: '143fe6ac-c505-4a85-a055-e02665f0fce3' },
    create: {
      id: '143fe6ac-c505-4a85-a055-e02665f0fce3',
      username: 'System',
      email: 'system@rewards.gg',
      isDeveloper: true,
      emailVerified: true,
      policyAgreed: true,
      reference: UserReference.SITE_DIRECT,
      adminPermissions: Object.values(AdminPermission),
      password: await bcrypt.hash(config.get('USER_ROOT_PASSWORD'), 10),
      avatarUrl: new URL('/static/logo.svg', config.get('APP_BE_ORIGIN')).toString(),
      roles: [UserRole.USER, UserRole.CREATOR, UserRole.ADMIN],
      liveStreamSettings: { create: {} },
      settings: { create: { metadata: { create: {} } } },
    },
    update: {
      isDeveloper: true,
      emailVerified: true,
      policyAgreed: true,
      isDeleted: false,
      adminPermissions: Object.values(AdminPermission),
      avatarUrl: new URL('/static/logo.svg', config.get('APP_BE_ORIGIN')).toString(),
      roles: [UserRole.USER, UserRole.CREATOR, UserRole.ADMIN],
    },
  });
}
