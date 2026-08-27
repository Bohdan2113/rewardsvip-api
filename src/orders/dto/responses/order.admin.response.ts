import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';
import { OrderUserResponse } from './order.user.response';

export class OrderCreatorResponse extends OrderUserResponse {
  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly creatorPrivateComment!: string | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly user!: UserMinimalResponse;

  static prismaSelect() {
    return {
      ...OrderUserResponse.prismaSelect(),

      creatorPrivateComment: true,
      userId: true,
      user: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['productOrder'], 'findUnique'>['select'];
  }
}
