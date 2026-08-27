import { PickType } from '@nestjs/swagger';
import { CreateStoreDto } from './create-store.body';

export class UpdateStoreCreatorBody extends PickType(CreateStoreDto, ['description']) {}
