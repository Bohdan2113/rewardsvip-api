import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { CreatorsBySlugCommonParams } from '../../creators/dto/requests/params/creators-by-slug.common.params';
import { FindOfferIdParams } from '../dto/request/param/find-offer.param';
import { OfferPaginationQuery } from '../dto/request/query/offer.query';
import { OfferUserResponse } from '../dto/response/offer-user.response';
import { ExclusiveOffersPublicService } from '../services/exclusive-offers-public.service';

@SkipAuth()
@ApiTags('Exclusive Offers [AS PUBLIC]')
@Controller('/public/exclusive-offers')
export class ExclusiveOffersPublicController {
  constructor(private readonly exclusiveOffersPublicService: ExclusiveOffersPublicService) {}

  @ApiOperation({ summary: 'Find all creator offer' })
  @TransformResponse(PaginatedResponse(OfferUserResponse))
  @Get('/all/:creatorSlug')
  public async findCreatorAllOffers(
    @Param() param: CreatorsBySlugCommonParams,
    @Query() query: OfferPaginationQuery,
  ): Promise<PaginatedResponseShape<OfferUserResponse>> {
    return this.exclusiveOffersPublicService.getOffers(param.creatorSlug, query);
  }

  @ApiOperation({ summary: 'Find one user offer' })
  @TransformResponse(OfferUserResponse)
  @Get('/one/:offerId')
  public async findCreatorOneOffers(@Param() params: FindOfferIdParams): Promise<OfferUserResponse> {
    return this.exclusiveOffersPublicService.getOffer(params.offerId);
  }
}
