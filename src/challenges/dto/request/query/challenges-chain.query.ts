import { OmitType } from '@nestjs/swagger';
import { ChallengesCommonQuery } from './challenges.query';

export class ChallengesChainPaginateQuery extends OmitType(ChallengesCommonQuery, ['types', 'isChain'] as const) {}
