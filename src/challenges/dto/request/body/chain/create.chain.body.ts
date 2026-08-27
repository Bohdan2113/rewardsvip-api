import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsInt, IsObject, IsUUID, ValidateNested } from 'class-validator';

export class CreateChainBody {
  @ApiProperty({
    description: 'Challenge Id',
    format: 'uuid',
    required: true,
  })
  @IsUUID('all')
  public readonly challengeId!: string;

  @ApiProperty({
    description: 'Order',
    example: 1,
    required: true,
  })
  @IsInt()
  @Type(() => Number)
  public readonly order!: number;
}

export class CreateChainArrayBody {
  @ApiProperty({
    type: () => CreateChainBody,
    isArray: true,
    description: 'List of chain challenges',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(50)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => CreateChainBody)
  public readonly items!: CreateChainBody[];
}
