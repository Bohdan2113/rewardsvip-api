import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateOfferAdminBody } from '../dto/request/body/create-offer-admin.body';
import { UpdateOfferAdminBody } from '../dto/request/body/update-offer-admin.body';
import { FindOfferIdParams } from '../dto/request/param/find-offer.param';
import { OfferPaginationAdminQuery } from '../dto/request/query/offer-admin.query';
import { OfferResponse } from '../dto/response/offer.response';
import { ExclusiveOffersAdminService } from '../services/exclusive-offers-admin.service';

@ApiTags('Exclusive Offers [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.OFFERS_MANAGEMENT])
@Controller('admin/exclusive-offers')
export class ExclusiveOffersAdminController {
  constructor(private readonly exclusiveOffersService: ExclusiveOffersAdminService) {}

  @ApiOperation({ summary: 'Add offer' })
  @TransformResponse(OfferResponse)
  @Post('/')
  public async createOffer(@Body() body: CreateOfferAdminBody): Promise<OfferResponse> {
    return await this.exclusiveOffersService.createExclusiveOffer(body);
  }

  @ApiOperation({ summary: 'Find all offers' })
  @TransformResponse(PaginatedResponse(OfferResponse))
  @Get('/all')
  public async findCreatorAllOffers(
    @Query() query: OfferPaginationAdminQuery,
  ): Promise<PaginatedResponseShape<OfferResponse>> {
    return this.exclusiveOffersService.getOffers(query);
  }

  @ApiOperation({ summary: 'Find one creator offer' })
  @TransformResponse(OfferResponse)
  @Get('/one/:offerId')
  public async findCreatorOneOffers(
    @User() user: Express.User,
    @Param() params: FindOfferIdParams,
  ): Promise<OfferResponse> {
    return this.exclusiveOffersService.getOffer(user.id, params.offerId);
  }

  @ApiOperation({ summary: 'Update a offer' })
  @TransformResponse(OfferResponse)
  @Patch('/:offerId')
  public async updateOffer(
    @Param() params: FindOfferIdParams,
    @Body() body: UpdateOfferAdminBody,
  ): Promise<OfferResponse> {
    return this.exclusiveOffersService.updateExclusiveOffer(params.offerId, body);
  }

  @ApiOperation({ summary: 'Delete a offer' })
  @TransformResponse(OfferResponse)
  @Delete('/:offerId')
  public async deleteOffer(@Param() params: FindOfferIdParams) {
    return await this.exclusiveOffersService.deleteExclusiveOffer(params.offerId);
  }
}
