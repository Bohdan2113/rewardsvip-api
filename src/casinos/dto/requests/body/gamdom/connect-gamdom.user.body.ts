import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export class ConnectGamdomUserBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Matches(/^[a-zA-Z0-9_]+$/)
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly betId?: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly casinoUsername!: string;
}
