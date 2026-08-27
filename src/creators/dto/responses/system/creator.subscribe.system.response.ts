import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { OAuthCommonResponse } from 'src/auth/dto/responses/oauth.common.response';

export class CreatorSubscribeSystemResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: () => OAuthCommonResponse, required: true, nullable: true })
  @Expose()
  @Type(() => OAuthCommonResponse)
  public readonly oauthTokens!: OAuthCommonResponse[];

  static prismaSelect(userId: string) {
    return {
      id: true,
      subscribers: { select: { id: true }, where: { id: userId } },
      oauthTokens: { select: OAuthCommonResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
