import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { ProviderIdParams } from 'src/challenges/dto/request/param/provider-id.param';
import { TemplateResponse } from 'src/challenges/dto/response/template.response';
import { ChallengeTemplateAdminService } from 'src/challenges/services/challenge-template/challenge-template-admin.service';
import { AllowedAdminPermissions } from '../../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';
import { UpdateTemplateGeneralRewardAdminBody } from 'src/challenges/dto/request/body/template/update-template-general.body';
import { FindTemplateCommonQuery } from 'src/challenges/dto/request/query/find-template.common.query';

@ApiTags('Challenge providers [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin/challenges/template')
export class ChallengeTemplateAdminController {
  constructor(private readonly challengeTemplateAdminService: ChallengeTemplateAdminService) {}

  @ApiOperation({ summary: 'Get All Templates' })
  @TransformResponse(PaginatedResponse(TemplateResponse))
  @Get('/all')
  public async getProviders(
    @Query() query: FindTemplateCommonQuery,
  ): Promise<PaginatedResponseShape<TemplateResponse>> {
    return await this.challengeTemplateAdminService.getTemplates(query);
  }

  @ApiOperation({ summary: 'Get One Templates' })
  @TransformResponse(TemplateResponse)
  @Get('/one/:providerId')
  public async getOneProvider(@Param() param: ProviderIdParams): Promise<TemplateResponse> {
    return await this.challengeTemplateAdminService.getTemplate(param.providerId);
  }

  @ApiOperation({ summary: 'Update Template General Reward' })
  @TransformResponse(TemplateResponse)
  @Patch('/one/:providerId')
  public async setGeneralReward(
    @Param() param: ProviderIdParams,
    @Body() body: UpdateTemplateGeneralRewardAdminBody,
  ): Promise<TemplateResponse> {
    return await this.challengeTemplateAdminService.updateGeneralReward(param.providerId, body);
  }
}
