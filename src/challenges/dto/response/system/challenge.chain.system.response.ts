import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChainSystemResponse } from './chain.system.response';

export class ChallengeChainSystemResponse {
  @ApiProperty()
  @Type(() => ChainSystemResponse)
  @Expose()
  public readonly chain!: ChainSystemResponse;

  static prismaSelect(userId: string) {
    return {
      order: true,
      chain: { select: ChainSystemResponse.prismaSelect(userId) },
    } satisfies Prisma.ChallengeChainChallengeSelect;
  }
}
