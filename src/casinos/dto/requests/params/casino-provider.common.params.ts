import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class CasinoProviderPublicParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: true })
  @Type(() => String)
  @IsUUID('all')
  public readonly casinoProviderId!: string;
}
