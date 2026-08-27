import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateOfferBody } from '../dto/request/body/create-offer.body';
import { UpdateOfferBody } from '../dto/request/body/update-offer.body';
import { FindOfferIdParams } from '../dto/request/param/find-offer.param';
import { OfferPaginationQuery } from '../dto/request/query/offer.query';
import { OfferResponse } from '../dto/response/offer.response';
import { ExclusiveOffersCreatorService } from '../services/exclusive-offers-creator.service';

@ApiTags('Exclusive Offers [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.OFFERS_MANAGEMENT])
@Controller('creator/exclusive-offers')
export class ExclusiveOffersCreatorController {
  constructor(private readonly exclusiveOffersService: ExclusiveOffersCreatorService) {}

  @ApiOperation({ summary: 'Add offer' })
  @TransformResponse(OfferResponse)
  @Post('/')
  public async createOffer(@User() user: Express.User, @Body() body: CreateOfferBody): Promise<OfferResponse> {
    return await this.exclusiveOffersService.createExclusiveOffer(user.id, body);
  }

  @ApiOperation({ summary: 'Find all creator offer' })
  @TransformResponse(PaginatedResponse(OfferResponse))
  @Get('/all')
  public async findCreatorAllOffers(
    @User() user: Express.User,
    @Query() query: OfferPaginationQuery,
  ): Promise<PaginatedResponseShape<OfferResponse>> {
    return this.exclusiveOffersService.getOffers(user.id, query);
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
    @User() user: Express.User,
    @Param() params: FindOfferIdParams,
    @Body() body: UpdateOfferBody,
  ): Promise<OfferResponse> {
    return this.exclusiveOffersService.updateExclusiveOffer(params.offerId, user.id, body);
  }

  @ApiOperation({ summary: 'Delete a offer' })
  @TransformResponse(OfferResponse)
  @Delete('/:offerId')
  public async deleteOffer(@User() user: Express.User, @Param() params: FindOfferIdParams) {
    return await this.exclusiveOffersService.deleteExclusiveOffer(params.offerId, user.id);
  }
}
