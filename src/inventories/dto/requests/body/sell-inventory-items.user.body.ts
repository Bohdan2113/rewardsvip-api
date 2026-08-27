import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsUUID } from 'class-validator';

export class SellInventoryItemsUserBody {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: true, nullable: false })
  @ArrayMaxSize(200)
  @IsUUID('all', { each: true })
  @Type(() => String)
  public readonly itemIds!: string[];
}
