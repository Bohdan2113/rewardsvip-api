import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { StoreRaffleAllPublicResponse } from './find-raffle-all.public.response';

export class StoreRaffleAllUserResponse extends StoreRaffleAllPublicResponse {
  @ApiProperty({ type: 'number' })
  @Expose()
  public readonly userEntries!: number | null;

  static prismaSelect() {
    return {
      ...StoreRaffleAllPublicResponse.prismaSelect(),
    } satisfies Prisma.StoreRaffleSelect;
  }
}
