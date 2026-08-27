import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { MetadataPublicResponse } from 'src/misc/dto/responses/metadata.public.response';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { CustomDomainPublicResponse } from '../dto/responses/custom-domain.public.response';
import { ExperienceLevelPublicResponse } from '../dto/responses/experience-level.public.response';
import { MiscPublicService } from '../services/misc.public.service';

@SkipAuth()
@ApiTags('Misc [PUBLIC]')
@Controller('/misc')
export class MiscPublicController {
  constructor(private readonly miscPublicService: MiscPublicService) {}

  @ApiOperation({ description: 'Get experience levels' })
  @TransformResponse(MetadataPublicResponse)
  @Get('/metadata')
  public async getMetadata(): Promise<MetadataPublicResponse> {
    return await this.miscPublicService.getMetadata();
  }

  @ApiOperation({ description: 'Get experience levels' })
  @TransformResponse(ExperienceLevelPublicResponse, true)
  @Get('/experience-levels')
  public async getLevels(): Promise<ExperienceLevelPublicResponse[]> {
    return await this.miscPublicService.getExperienceLevels();
  }

  @ApiOperation({ description: 'Get custom domain tp user map' })
  @TransformResponse(CustomDomainPublicResponse, true)
  @Get('/custom-domains')
  public async getDomains(): Promise<CustomDomainPublicResponse[]> {
    return await this.miscPublicService.getCustomDomains();
  }
}
