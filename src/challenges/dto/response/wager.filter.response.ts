import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class WagerFilterResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'Stake' })
  @Expose()
  public readonly name!: string;

  static prismaSelect() {
    return {
      id: true,
      name: true,
    } satisfies Prisma.ChallengeProviderSelect;
  }
}
