import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsUUID, ValidateNested } from 'class-validator';
import { PushWagerType } from '../../../../casinos.enum';
import { CreateWagerCreatorBody } from './create-wager.creator.body';

export class PushWagersCreatorBody {
  @ApiProperty({ enum: PushWagerType, required: true, nullable: false })
  @IsEnum(PushWagerType)
  @Type(() => String)
  public readonly type!: PushWagerType;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly providerId!: string;

  @ApiProperty({ type: () => CreateWagerCreatorBody, isArray: true, required: true, nullable: false })
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWagerCreatorBody)
  public readonly wagers!: CreateWagerCreatorBody[];
}
