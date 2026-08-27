import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class WalletIdParam {
  @ApiProperty({ example: 1, description: 'Resource identifier' })
  @Type(() => String)
  @IsUUID('all')
  public readonly walletId!: string;
}
