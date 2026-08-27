import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { UpdateLiveStreamSettingsCreatorBody } from './update-live-stream-settings.creator.body';

export class UpdateLiveStreamSettingsAdminBody extends UpdateLiveStreamSettingsCreatorBody {
  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly isNativePlayer?: boolean;
}
