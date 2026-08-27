import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';
import { StaffCreatorResponse } from './staff.creator.response';

export class StaffUserResponse extends StaffCreatorResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Type(() => String)
  @IsUUID('all')
  @Expose()
  public readonly creatorId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly creator!: UserMinimalResponse;

  public static prismaSelect() {
    return {
      ...StaffCreatorResponse.prismaSelect(),

      creatorId: true,
      creator: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['staff'], 'findUnique'>['select'];
  }
}
