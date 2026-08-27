import { PartialType } from '@nestjs/swagger';
import { CreateTemplateBody } from './create-template.body';

export class UpdateTemplateBody extends PartialType(CreateTemplateBody) {}
