import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateRequestUserBody } from '../dto/requests/body/create-request.user.body';
import { WaitlistUserResponse } from '../dto/responses/waitlist.user.response';
import { WaitlistUserService } from '../services/waitlist.user.service';

@ApiTags('Waitlist [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/waitlist')
export class WaitlistUserController {
  constructor(private readonly waitlistUserService: WaitlistUserService) {}

  @ApiOperation({ summary: 'Create request for invite streamer' })
  @TransformResponse(WaitlistUserResponse)
  @Post('/')
  public async createRequest(
    @Body() dto: CreateRequestUserBody,
    @User() user: Express.User,
  ): Promise<WaitlistUserResponse> {
    return await this.waitlistUserService.createRequest(user, dto);
  }
}
