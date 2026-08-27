import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class CreateInventoryItemCreatorParams {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly productId!: string;
}
