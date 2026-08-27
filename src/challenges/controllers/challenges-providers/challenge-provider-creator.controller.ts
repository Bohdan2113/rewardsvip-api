import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { ProviderIdParams } from 'src/challenges/dto/request/param/provider-id.param';
import { ProviderResponse } from 'src/challenges/dto/response/provider.response';
import { ChallengeProviderAdminService } from 'src/challenges/services/challenges-providers/challenge-provider-admin.service';

@ApiTags('Challenge providers [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@Controller('/creator/challenges/provider')
export class ChallengeProviderCreatorController {
  constructor(private readonly challengeProviderAdminService: ChallengeProviderAdminService) {}

  @ApiOperation({ summary: 'Get All Providers' })
  @TransformResponse(PaginatedResponse(ProviderResponse))
  @Get('/all')
  public async getProviders(@Query() query: PaginatedQuery): Promise<PaginatedResponseShape<ProviderResponse>> {
    return await this.challengeProviderAdminService.getProviders(query);
  }

  @ApiOperation({ summary: 'Get One Providers' })
  @TransformResponse(ProviderResponse)
  @Get('/one/:providerId')
  public async getOneProvider(@Param() param: ProviderIdParams): Promise<ProviderResponse> {
    return await this.challengeProviderAdminService.getProvider(param.providerId);
  }
}
