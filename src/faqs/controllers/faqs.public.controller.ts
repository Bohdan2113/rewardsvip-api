import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FaqCommonParams } from '../dto/requests/params/faq.common.params';
import { FindFaqsPublicQuery } from '../dto/requests/query/find-faqs.public.query';
import { FaqPublicResponse } from '../dto/responses/faq.public.response';
import { FaqsPublicService } from '../services/faqs.public.service';

@ApiTags('FAQs [PUBLIC]')
@SkipAuth()
@Controller('/public/faqs')
export class FaqsPublicController {
  constructor(private readonly faqsPublicService: FaqsPublicService) {}

  @ApiOperation({ description: 'Get FAQs' })
  @TransformResponse(PaginatedResponse(FaqPublicResponse))
  @Get('/')
  public async findMany(@Query() query: FindFaqsPublicQuery): Promise<PaginatedResponseShape<FaqPublicResponse>> {
    return await this.faqsPublicService.findMany(query);
  }

  @ApiOperation({ description: 'Get FAQ by ID' })
  @TransformResponse(FaqPublicResponse)
  @Get('/:faqId')
  public async findOne(@Param() params: FaqCommonParams): Promise<FaqPublicResponse> {
    return await this.faqsPublicService.findOne(params.faqId);
  }
}
