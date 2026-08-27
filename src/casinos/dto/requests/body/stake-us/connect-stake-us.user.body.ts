import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, IsUUID, Matches } from 'class-validator';

export class ConnectStakeUsUserBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Matches(/^[a-zA-Z0-9_]+$/)
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly casinoUsername!: string;
}
