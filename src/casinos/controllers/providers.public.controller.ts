import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { FindCasinoProviderPublicQuery } from '../dto/requests/query/find-casino-provider.public.query';
import { CasinoProviderPublicResponse } from '../dto/responses/casino-provider.public.response';
import { CasinoProviderPublicService } from '../services/custom/casino.public.service';

@SkipAuth()
@ApiTags('Casinos Providers [AS PUBLIC]')
@Controller('/public/casinos')
export class CasinosProvidersPublicController {
  constructor(private readonly casinoProviderUserService: CasinoProviderPublicService) {}

  @ApiOperation({ summary: 'Find all casino providers' })
  @TransformResponse(PaginatedResponse(CasinoProviderPublicResponse))
  @Get('/providers/all')
  public async findAllCasinoProviders(
    @Query() query: FindCasinoProviderPublicQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderPublicResponse>> {
    return this.casinoProviderUserService.getAllCasinoProviders(query);
  }
}
