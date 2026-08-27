import { WalletType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class CreateStoreDto {
  @ApiProperty({ example: 'my-store' })
  @IsString()
  public readonly slug!: string;

  @ApiProperty({ example: 'Main store', required: false, nullable: true })
  @IsString()
  @IsOptional()
  public readonly description?: string;

  @ApiProperty({ enum: WalletType, example: WalletType.GENERAL })
  @IsEnum(WalletType)
  public readonly type!: WalletType;

  @ApiProperty({
    description: 'User ID of the store owner. Required if type = STREAMER.',
    example: 123,
    required: false,
    nullable: true,
  })
  @ValidateIf((o) => o.type === WalletType.STREAMER)
  @Type(() => String)
  @IsUUID('all')
  public readonly ownerId?: string;
}
