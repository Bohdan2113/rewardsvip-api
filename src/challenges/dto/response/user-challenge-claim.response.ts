import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { ChallengeResponse } from './challenge.response';

export class UserChallengeClaimResponse {
  @ApiProperty({ type: () => UserPublicResponse, required: true, nullable: false })
  @Expose()
  @ValidateNested()
  @Type(() => UserPublicResponse)
  public readonly user!: UserPublicResponse;

  @ApiProperty({ type: () => ChallengeResponse, required: true, nullable: false })
  @Expose()
  @ValidateNested()
  @Type(() => ChallengeResponse)
  public readonly storeChallenge!: ChallengeResponse;
}
