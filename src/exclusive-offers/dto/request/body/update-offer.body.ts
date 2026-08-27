import { PartialType } from '@nestjs/swagger';
import { CreateOfferBody } from './create-offer.body';

export class UpdateOfferBody extends PartialType(CreateOfferBody) {}
