import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { ComingSoonSubscribeBody } from '../dto/requests/body/coming-soon-subscribe.dto';
import { ComingSoonEmailResponse } from '../dto/responses/coming-soon-subscribe.response.dto';
import { ComingSoonPublicService } from '../services/coming-soon.public.service';

@SkipAuth()
@ApiTags('Coming Soon [PUBLIC]')
@Controller('/public/coming-soon')
export class ComingSoonPublicController {
  constructor(private readonly comingSoonService: ComingSoonPublicService) {}

  @ApiOperation({ summary: 'Coming Soon Subscribe' })
  @TransformResponse(ComingSoonEmailResponse)
  @Post('/subscribe')
  public async subscribeEmail(@Body() dto: ComingSoonSubscribeBody): Promise<ComingSoonEmailResponse> {
    return await this.comingSoonService.subscribe(dto);
  }
}
