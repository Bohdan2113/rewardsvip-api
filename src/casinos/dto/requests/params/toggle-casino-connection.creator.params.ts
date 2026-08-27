import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class ToggleCasinoConnectionCreatorParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly providerId!: string;
}
