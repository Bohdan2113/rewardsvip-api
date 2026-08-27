import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PostFaqAdminBody } from 'src/faqs/dto/requests/body/post-faq.admin.body';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { PatchFaqCreatorBody } from '../dto/requests/body/patch-faq.creator.body';
import { FaqCommonParams } from '../dto/requests/params/faq.common.params';
import { FaqPublicResponse } from '../dto/responses/faq.public.response';
import { FaqsAdminService } from '../services/faqs.admin.service';

@ApiTags('FAQs [AS ADMIN]')
@Controller('/admin/faqs')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.FAQS_MANAGEMENT])
export class FaqsAdminController {
  constructor(private readonly faqsAdminService: FaqsAdminService) {}

  @ApiOperation({ description: 'Create FAQ' })
  @TransformResponse(FaqPublicResponse)
  @Post('/')
  public async createFaq(@Body() body: PostFaqAdminBody): Promise<FaqPublicResponse> {
    return await this.faqsAdminService.createFaq(body);
  }

  @ApiOperation({ description: 'Patch FAQ' })
  @TransformResponse(FaqPublicResponse)
  @Patch('/:faqId')
  public async patchFaq(
    @Param() params: FaqCommonParams,
    @Body() body: PatchFaqCreatorBody,
  ): Promise<FaqPublicResponse> {
    return await this.faqsAdminService.patchFaq(params.faqId, body);
  }

  @ApiOperation({ description: 'Delete FAQ' })
  @TransformResponse(FaqPublicResponse)
  @Delete('/:faqId')
  public async deleteFaq(@Param() params: FaqCommonParams): Promise<FaqPublicResponse> {
    return await this.faqsAdminService.deleteFaq(params.faqId);
  }
}
