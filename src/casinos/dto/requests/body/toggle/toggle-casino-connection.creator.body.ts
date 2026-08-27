import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class ToggleCasinoConnectionCreatorBody {
  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly isEnabled!: boolean;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  public readonly refferalCode!: string;
}
