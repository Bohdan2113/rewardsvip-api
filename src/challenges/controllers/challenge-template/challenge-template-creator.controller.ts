import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { FindTemplateCommonQuery } from 'src/challenges/dto/request/query/find-template.common.query';
import { ProviderIdParams } from 'src/challenges/dto/request/param/provider-id.param';
import { TemplateResponse } from 'src/challenges/dto/response/template.response';
import { ChallengeTemplateCreatorService } from 'src/challenges/services/challenge-template/challenge-template-creator.service';

@ApiTags('Challenge providers [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@Controller('/creator/challenges/template')
export class ChallengeTemplateCreatorController {
  constructor(private readonly challengeTemplateCreatorService: ChallengeTemplateCreatorService) {}

  @ApiOperation({ summary: 'Get All Templates' })
  @TransformResponse(PaginatedResponse(TemplateResponse))
  @Get('/all')
  public async getProviders(
    @User() user: Express.User,
    @Query() query: FindTemplateCommonQuery,
  ): Promise<PaginatedResponseShape<TemplateResponse>> {
    return await this.challengeTemplateCreatorService.getTemplates(user.id, query);
  }

  @ApiOperation({ summary: 'Get One Templates' })
  @TransformResponse(TemplateResponse)
  @Get('/one/:providerId')
  public async getOneProvider(@User() user: Express.User, @Param() param: ProviderIdParams): Promise<TemplateResponse> {
    return await this.challengeTemplateCreatorService.getTemplate(user.id, param.providerId);
  }
}
