import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { UpdateReferralCreatorBody } from 'src/casinos/dto/requests/body/common/update-referral.creator.body';

export class UpdateReferralsCreatorBody extends UpdateReferralCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: true, nullable: false })
  @IsUUID('4', { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly connectionIds!: string[];
}
