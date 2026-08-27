import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../dto/response/user-challenge-progress.response';

export interface ReviewProviderStrategy {
  execute(user: Express.User, progress: UserChallengeSystemProgressResponse): Promise<UserChallengeProgressResponse>;
  provider: ProviderEnum;
}
