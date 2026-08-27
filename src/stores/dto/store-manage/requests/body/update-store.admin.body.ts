import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateStoreDto } from './create-store.body';
import { StoreStatus } from '@app/common/prisma/.generated/enums';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateStoreAdminBody extends PartialType(CreateStoreDto) {
  @ApiProperty({
    enum: StoreStatus,
    example: StoreStatus.DRAFT,
    required: false,
    default: StoreStatus.DRAFT,
  })
  @IsEnum(StoreStatus)
  @IsOptional()
  public readonly status?: StoreStatus;
}
