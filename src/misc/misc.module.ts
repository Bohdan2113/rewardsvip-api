import { Module } from '@nestjs/common';
import { MiscPublicController } from './controllers/misc.public.controller.';
import { MiscPublicService } from './services/misc.public.service';

@Module({
  imports: [],
  controllers: [MiscPublicController],
  providers: [MiscPublicService],
  exports: [MiscPublicService],
})
export class MiscModule {}
