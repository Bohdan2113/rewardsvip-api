import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export class ConnectCustomUserBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly providerId!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Matches(/^[a-zA-Z0-9_]+$/)
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly casinoUsername!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly betId?: string | null;
}
