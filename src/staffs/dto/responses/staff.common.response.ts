import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';

export class StaffCommonResponse {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly memberId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly member!: UserMinimalResponse;

  public static prismaSelect() {
    return {
      memberId: true,
      member: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['staff'], 'findUnique'>['select'];
  }
}
