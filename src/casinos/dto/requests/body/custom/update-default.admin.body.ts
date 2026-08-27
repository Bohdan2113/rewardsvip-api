import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { CreateDefaultProviderAdminBody } from './create-default.admin.body';

export class UpdateDefaultProviderAdminBody extends PartialType(CreateDefaultProviderAdminBody) {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  @Type(() => Boolean)
  public readonly isDisabled?: boolean;
}
