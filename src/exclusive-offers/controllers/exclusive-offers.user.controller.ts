import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { CreatorsBySlugCommonParams } from '../../creators/dto/requests/params/creators-by-slug.common.params';
import { ClaimOfferBody } from '../dto/request/body/claim-offer.body';
import { FindOfferIdParams } from '../dto/request/param/find-offer.param';
import { OfferPaginationQuery } from '../dto/request/query/offer.query';
import { OfferUserResponse } from '../dto/response/offer-user.response';
import { OfferResponse } from '../dto/response/offer.response';
import { ExclusiveOffersUserService } from '../services/exclusive-offers-user.service';

@ApiTags('Exclusive Offers [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/exclusive-offers')
export class ExclusiveOffersUserController {
  constructor(private readonly exclusiveOffersUserService: ExclusiveOffersUserService) {}

  @ApiOperation({ summary: 'Find all creator offer' })
  @TransformResponse(PaginatedResponse(OfferUserResponse))
  @Get('/all/:creatorSlug')
  public async findCreatorAllOffers(
    @Param() param: CreatorsBySlugCommonParams,
    @Query() query: OfferPaginationQuery,
  ): Promise<PaginatedResponseShape<OfferUserResponse>> {
    return this.exclusiveOffersUserService.getOffers(param.creatorSlug, query);
  }

  @ApiOperation({ summary: 'Find one user offer' })
  @TransformResponse(OfferUserResponse)
  @Get('/one/:offerId')
  public async findCreatorOneOffers(@Param() params: FindOfferIdParams): Promise<OfferUserResponse> {
    return this.exclusiveOffersUserService.getOffer(params.offerId);
  }

  @ApiOperation({ summary: 'Claim offer' })
  @TransformResponse(OfferResponse)
  @UseGuards(AuthGuard)
  @Post('/claim')
  public async claimOffer(@User() user: Express.User, @Body() data: ClaimOfferBody): Promise<OfferResponse> {
    return await this.exclusiveOffersUserService.claimOffer(user.id, data);
  }
}
