import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class MetaSystemResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'SomeDate' })
  @Type(() => Date)
  @Expose()
  public readonly lastComplete!: Date;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly claimCount!: number;

  static prismaSelect() {
    return {
      id: true,
      lastComplete: true,
      claimCount: true,
    } satisfies Prisma.ChallengeMetaSelect;
  }
}
