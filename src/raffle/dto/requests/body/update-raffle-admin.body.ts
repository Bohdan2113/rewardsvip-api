import { RaffleStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateRaffleAdminBody } from './add-raffle-admin.body';

export class UpdateRaffleAdminBody extends PartialType(OmitType(CreateRaffleAdminBody, ['prizeId'] as const)) {
  @ApiProperty({ enum: RaffleStatus, required: false, nullable: false })
  @IsEnum(RaffleStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: RaffleStatus;
}
