import runtime from '@prisma/client/runtime/client';
import { PrismaService } from './prisma.service';

export type PrismaTransaction = Omit<PrismaService['$'], runtime.ITXClientDenyList>;
