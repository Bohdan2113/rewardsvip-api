import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { FindCreatorsPublicQuery } from './find-creators.public.query';

export class FindCreatorsUserQuery extends FindCreatorsPublicQuery {
  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly imSubscribed?: boolean;
}
