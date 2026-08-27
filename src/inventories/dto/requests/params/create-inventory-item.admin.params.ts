import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { CreateInventoryItemCreatorParams } from './create-inventory-item.creator.params';

export class CreateInventoryItemAdminParams extends CreateInventoryItemCreatorParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
