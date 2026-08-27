import { Module } from '@nestjs/common';
import { ComingSoonPublicController } from './controllers/coming-soon.public.controller';
import { ComingSoonPublicService } from './services/coming-soon.public.service';

@Module({
  controllers: [ComingSoonPublicController],
  providers: [ComingSoonPublicService],
  exports: [ComingSoonPublicService],
})
export class ComingSoonModule {}
