import { RaffleStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateRaffleCreatorBody } from './add-raffle-creator.body';

export class UpdateRaffleCreatorBody extends PartialType(OmitType(CreateRaffleCreatorBody, ['prizeSlug'] as const)) {
  @ApiProperty({ enum: RaffleStatus, required: false, nullable: false })
  @IsEnum(RaffleStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: RaffleStatus;
}
