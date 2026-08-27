import { Module } from '@nestjs/common';
import { FaqsAdminController } from './controllers/faqs.admin.controller';
import { FaqsCreatorController } from './controllers/faqs.creator.controller';
import { FaqsPublicController } from './controllers/faqs.public.controller';
import { FaqsAdminService } from './services/faqs.admin.service';
import { FaqsCreatorService } from './services/faqs.creator.service';
import { FaqsPublicService } from './services/faqs.public.service';

@Module({
  imports: [],
  controllers: [FaqsAdminController, FaqsCreatorController, FaqsPublicController],
  providers: [FaqsAdminService, FaqsCreatorService, FaqsPublicService],
  exports: [FaqsAdminService, FaqsCreatorService, FaqsPublicService],
})
export class FaqsModule {}
