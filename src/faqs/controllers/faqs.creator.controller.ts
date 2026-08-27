import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { PatchFaqCreatorBody } from '../dto/requests/body/patch-faq.creator.body';
import { PostFaqCreatorBody } from '../dto/requests/body/post-faq.creator.body';
import { FaqCommonParams } from '../dto/requests/params/faq.common.params';
import { FaqPublicResponse } from '../dto/responses/faq.public.response';
import { FaqsCreatorService } from '../services/faqs.creator.service';

@ApiTags('FAQs [AS CREATOR]')
@Controller('/creator/faqs')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.FAQS_MANAGEMENT])
export class FaqsCreatorController {
  constructor(private readonly faqsCreatorService: FaqsCreatorService) {}

  @ApiOperation({ description: 'Create FAQ' })
  @TransformResponse(FaqPublicResponse)
  @Post('/')
  public async createFaq(@User() user: Express.User, @Body() body: PostFaqCreatorBody): Promise<FaqPublicResponse> {
    return await this.faqsCreatorService.createFaq(user.id, body);
  }

  @ApiOperation({ description: 'Patch FAQ' })
  @TransformResponse(FaqPublicResponse)
  @Patch('/:faqId')
  public async patchFaq(
    @User() user: Express.User,
    @Param() params: FaqCommonParams,
    @Body() body: PatchFaqCreatorBody,
  ): Promise<FaqPublicResponse> {
    return await this.faqsCreatorService.patchFaq(user.id, params.faqId, body);
  }

  @ApiOperation({ description: 'Delete FAQ' })
  @TransformResponse(FaqPublicResponse)
  @Delete('/:faqId')
  public async deleteFaq(@User() user: Express.User, @Param() params: FaqCommonParams): Promise<FaqPublicResponse> {
    return await this.faqsCreatorService.deleteFaq(user.id, params.faqId);
  }
}
