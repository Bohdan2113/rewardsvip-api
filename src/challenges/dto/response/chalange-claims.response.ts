import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Expose, Type } from 'class-transformer';
import { IsString, ValidateNested } from 'class-validator';
import { UserChallengeClaimResponse } from './user-challenge-claim.response';

export class ChallengeClaimsResponse {
  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly totalEarned!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly dailyEarned!: Decimal;

  @ApiProperty({ type: () => UserChallengeClaimResponse, isArray: true, required: true, nullable: false })
  @Expose()
  @ValidateNested({ each: true })
  @Type(() => UserChallengeClaimResponse)
  public readonly totalTopClaims!: UserChallengeClaimResponse[];

  @ApiProperty({ type: () => UserChallengeClaimResponse, isArray: true, required: true, nullable: false })
  @Expose()
  @ValidateNested({ each: true })
  @Type(() => UserChallengeClaimResponse)
  public readonly dailyTopClaims!: UserChallengeClaimResponse[];
}
