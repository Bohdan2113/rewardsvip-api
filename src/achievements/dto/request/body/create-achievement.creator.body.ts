import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class CreateAchievementCreatorBody {
  @ApiProperty({
    description: 'Human-readable name of the achievement',
    example: 'Stake',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({
    description: 'Human-readable description of the achievement',
    example: 'Stake',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  public ico!: Express.Multer.File;
}
