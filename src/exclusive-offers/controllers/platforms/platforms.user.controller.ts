import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiExcludeController, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PlatformFilterResponse } from 'src/exclusive-offers/dto/response/platform-filter.response';
import { PlatformOffersUserService } from 'src/exclusive-offers/services/platform-user.service';
import { UserRole } from '../../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';
import { AuthGuard } from '../../../auth/guards/auth.guard';
import { CreatorsBySlugCommonParams } from '../../../creators/dto/requests/params/creators-by-slug.common.params';

@ApiExcludeController()
@ApiTags('Exclusive Offers Platform [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/exclusive-offers/platform')
export class PlatformOffersUserController {
  constructor(private readonly platformOffersService: PlatformOffersUserService) {}

  @ApiOperation({ summary: 'Find all offer user platforms [ Filter ]' })
  @TransformResponse(PlatformFilterResponse)
  @Get('/filters/:creatorSlug')
  public async findPlatformUserFilter(@Param() params: CreatorsBySlugCommonParams): Promise<PlatformFilterResponse[]> {
    return this.platformOffersService.getPlatformFilter(params.creatorSlug);
  }
}
