import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { IsEmail } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class ComingSoonEmailResponse {
  @ApiProperty()
  @IsEmail()
  @Expose()
  public readonly email!: string;

  static prismaSelect() {
    return {
      email: true,
    } satisfies Prisma.Args<PrismaService['$']['comingSoon'], 'findUnique'>['select'];
  }
}
