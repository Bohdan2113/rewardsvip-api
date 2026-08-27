import { PartialType } from '@nestjs/swagger';
import { CreatePlatformBody } from './create-platform.body';

export class UpdatePlatformBody extends PartialType(CreatePlatformBody) {}
