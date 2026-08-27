import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { Controller, Get, Param } from '@nestjs/common';
import { ApiExcludeController, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { PlatformFilterResponse } from 'src/exclusive-offers/dto/response/platform-filter.response';
import { CreatorsBySlugCommonParams } from '../../../creators/dto/requests/params/creators-by-slug.common.params';
import { PlatformOffersPublicService } from '../../services/platform-public.service';

@SkipAuth()
@ApiExcludeController()
@ApiTags('Exclusive Offers Platform [AS PUBLIC]')
@Controller('/public/exclusive-offers/platform')
export class PlatformOffersPublicController {
  constructor(private readonly platformOffersPublicService: PlatformOffersPublicService) {}

  @ApiOperation({ summary: 'Find all offer user platforms [ Filter ]' })
  @TransformResponse(PlatformFilterResponse)
  @Get('/filters/:creatorSlug')
  public async findPlatformUserFilter(@Param() params: CreatorsBySlugCommonParams): Promise<PlatformFilterResponse[]> {
    return this.platformOffersPublicService.getPlatformFilter(params.creatorSlug);
  }
}
