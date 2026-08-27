import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';
import { EventCreatorResponse } from './event.creator.response';

export class EventPublicResponse extends EventCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly user!: UserMinimalResponse;

  static prismaSelect() {
    return {
      ...EventCreatorResponse.prismaSelect(),

      userId: true,
      user: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['event'], 'findUnique'>['select'];
  }
}
