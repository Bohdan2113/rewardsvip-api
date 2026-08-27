import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class ProviderIdParams {
  @ApiProperty({ type: 'integer', example: 1, description: 'Resource identifier' })
  @Type(() => String)
  @IsUUID('all')
  public providerId!: string;
}
