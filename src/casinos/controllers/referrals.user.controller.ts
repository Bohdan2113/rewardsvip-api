import { Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ConnectionCreatorParams } from '../dto/requests/params/connection.creator.params';
import { FindReferralsUserQuery } from '../dto/requests/query/find-referrals.user.query';
import { SubscriptionReferralUserResponse } from '../dto/responses/subscription-referral.user.response';
import { CasinosReferralsUserService } from '../services/common/referrals.user.service';

@ApiTags('Casinos Referrals [AS USER]')
@Controller('/user/casinos/referrals')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class CasinosReferralsUserController {
  constructor(private readonly casinosReferralsUserService: CasinosReferralsUserService) {}

  @ApiOperation({ summary: 'Find all referrals' })
  @TransformResponse(PaginatedResponse(SubscriptionReferralUserResponse))
  @Get('/all')
  public async findAllReferrals(
    @User() user: Express.User,
    @Query() query: FindReferralsUserQuery,
  ): Promise<PaginatedResponseShape<SubscriptionReferralUserResponse>> {
    return await this.casinosReferralsUserService.findAllReferrals(user.id, query);
  }

  @ApiOperation({ summary: 'Find one referral by ID' })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/one/:connectionId')
  public async findOneReferral(
    @User() user: Express.User,
    @Param() params: ConnectionCreatorParams,
  ): Promise<SubscriptionReferralUserResponse> {
    return await this.casinosReferralsUserService.findOneReferral(user.id, params.connectionId);
  }

  @ApiOperation({ summary: 'Remove referral request' })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Delete('/one/:connectionId')
  public async deleteOneReferral(
    @User() user: Express.User,
    @Param() params: ConnectionCreatorParams,
  ): Promise<SubscriptionReferralUserResponse> {
    return await this.casinosReferralsUserService.deleteOneReferral(user.id, params.connectionId);
  }
}
