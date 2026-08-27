import { CasinoProviderProposeStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateProposeCasinoCreatorBody } from './create-propose-casino.creator.body';

export class UpdateProposeCasinoCreatorBody extends PartialType(CreateProposeCasinoCreatorBody) {
  @ApiProperty({
    description: 'Propose status',
    enum: CasinoProviderProposeStatus,
    required: false,
    nullable: false,
    example: CasinoProviderProposeStatus.PENDING,
  })
  @IsEnum(CasinoProviderProposeStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: CasinoProviderProposeStatus;
}
