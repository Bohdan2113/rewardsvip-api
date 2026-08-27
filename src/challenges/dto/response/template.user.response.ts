import { CheckType, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty, PickType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ProviderUserResponse } from './provider.user.response';
import { TemplateResponse } from './template.response';

export class TemplateUserResponse extends PickType(TemplateResponse, ['type', 'id', 'serviceType', 'title']) {
  @ApiProperty({ example: 'Some description' })
  @Expose()
  public readonly description?: string | null;

  @ApiProperty({ example: 'AUTO' })
  @Expose()
  public readonly checkType?: CheckType;

  @ApiProperty({ example: '20', type: 'string' })
  @Expose()
  public readonly generalTokenReward!: string;

  @ApiProperty()
  @Type(() => ProviderUserResponse)
  @Expose()
  public readonly provider!: ProviderUserResponse;

  static prismaSelect() {
    return {
      id: true,
      type: true,
      serviceType: true,
      title: true,
      description: true,
      checkType: true,
      generalTokenReward: true,
      provider: { select: ProviderUserResponse.prismaSelect() },
    } satisfies Prisma.ChallengeTemplateSelect;
  }
}
