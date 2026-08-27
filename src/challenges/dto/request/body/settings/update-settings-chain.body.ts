import { PartialType } from '@nestjs/swagger';
import { CreateSettingsChainBody } from './create-settings-chain.body';

export class UpdateSettingsChainBody extends PartialType(CreateSettingsChainBody) {}
