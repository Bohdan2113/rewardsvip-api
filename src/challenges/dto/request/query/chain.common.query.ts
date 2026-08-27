import { OmitType } from '@nestjs/swagger';
import { ChallengesCommonQuery } from './challenges.query';

export class ChainCommonQuery extends OmitType(ChallengesCommonQuery, ['types', 'isChain'] as const) {}
