import { StoreChallengeStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class UpdateStatusChainBody {
  @ApiProperty({
    description: 'Chain status',
    example: StoreChallengeStatus.ACTIVE,
    enum: StoreChallengeStatus,
    required: true,
  })
  @IsEnum(StoreChallengeStatus)
  public readonly status!: StoreChallengeStatus;
}
