import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { WalletIdParam } from '../dto/requests/params/wallet.params';
import { FindWalletsUserQuery } from '../dto/requests/query/find-wallets.user.query';
import { WalletUserResponse } from '../dto/response/wallet.user.response';
import { WalletsUserService } from '../services/wallets.user.service';

@ApiTags('Wallets [AS USER]')
@Controller('/user/wallet')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class WalletUserController {
  constructor(private readonly walletUserService: WalletsUserService) {}

  @ApiOperation({ summary: 'Find all wallets' })
  @TransformResponse(PaginatedResponse(WalletUserResponse))
  @Get('/all')
  public async findManyWallets(
    @User() user: Express.User,
    @Query() query: FindWalletsUserQuery,
  ): Promise<PaginatedResponseShape<WalletUserResponse>> {
    return await this.walletUserService.findManyWallets(user.id, query);
  }

  @ApiOperation({ summary: 'Find one wallet by ID' })
  @TransformResponse(WalletUserResponse)
  @Get('/one/:walletId')
  public async findOneWallet(@User() user: Express.User, @Param() params: WalletIdParam): Promise<WalletUserResponse> {
    return await this.walletUserService.findOneWallet(user.id, params.walletId);
  }
}
