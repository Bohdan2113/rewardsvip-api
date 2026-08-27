import { PartialType } from '@nestjs/swagger';
import { CreateCategoryBody } from './create-category.body';

export class UpdateCategoryBody extends PartialType(CreateCategoryBody) {}
