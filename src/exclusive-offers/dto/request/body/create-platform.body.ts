import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsUrl, Length } from 'class-validator';

export class CreatePlatformBody {
  @ApiProperty({
    description: 'Human-readable name of the platform',
    example: 'Stake',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({
    description: 'Platform link',
    example: 'https://stake.com',
  })
  @IsUrl()
  @Type(() => String)
  public readonly platformUrl!: string;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  public platformIco!: Express.Multer.File;
}
