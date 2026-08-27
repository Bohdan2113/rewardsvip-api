import {
  AuthErrorCodes,
  CreatorErrorCodes,
  FaqErrorCodes,
  InventoryErrorCodes,
  LeaderboardsErrorCodes,
  LiveStreamsErrorCodes,
  LootboxesErrorCodes,
  PaymentErrorCodes,
  RoleErrorCodes,
  SubscriptionRefferalErrorCodes,
  SupportTicketErrorCodes,
  SystemErrorCodes,
  UserErrorCodes,
  WagersErrorCodes,
} from './error-domains';
import { AchievementsErrorCodes } from './error-domains/achievements-errors.domain';
import { CasinoProviderErrorCodes } from './error-domains/casino-provider-errors.domain';
import { ChallengesErrorCodes } from './error-domains/challenges-errors.domain';
import { ChallengesSettingsCodes } from './error-domains/challenges-settings-errors.domain';
import { EventErrorCodes } from './error-domains/event-errors.domain';
import { ExclusiveOffersErrorCodes } from './error-domains/exclusive-offers-errors.domain';
import { IntegrationErrorCodes } from './error-domains/integrations-errors.domain';
import { NotificationErrorCodes } from './error-domains/notifications-errors.domain';
import { OAuthErrorCodes } from './error-domains/oauth-errors.domain';
import { RaffleErrorCodes } from './error-domains/raffle-errors.domain';
import { StaffErrorCodes } from './error-domains/staff-error.domain';
import { StoreErrorCodes } from './error-domains/store-errors.domain';
import { StoreOrderErrorCodes } from './error-domains/store-order-errors.domain';
import { SubscriptionErrorCodes } from './error-domains/subscription-errors.domain';
import { TransactionErrorCodes } from './error-domains/transaction-errors.domain';
import { WaitlistErrorCodes } from './error-domains/waitlist-errors.domain';
import { WalletErrorCodes } from './error-domains/wallet-errors.domain';

export function validateRegistry() {
  const ErrorCodeSources = [
    { name: 'AuthErrorCodes', codes: AuthErrorCodes },
    { name: 'UserErrorCodes', codes: UserErrorCodes },
    { name: 'PaymentErrorCodes', codes: PaymentErrorCodes },
    { name: 'SystemErrorCodes', codes: SystemErrorCodes },
    { name: 'RoleErrorCode', codes: RoleErrorCodes },
    { name: 'OAuthErrorCodes', codes: OAuthErrorCodes },
    { name: 'WalletErrorCodes', codes: WalletErrorCodes },
    { name: 'TransactionErrorCodes', codes: TransactionErrorCodes },
    { name: 'ExclusiveOffersErrorCodes', codes: ExclusiveOffersErrorCodes },
    { name: 'ChallengesErrorCodes', codes: ChallengesErrorCodes },
    { name: 'FaqErrorCodes', codes: FaqErrorCodes },
    { name: 'CreatorErrorCodes', codes: CreatorErrorCodes },
    { name: 'LootboxesErrorCodes', codes: LootboxesErrorCodes },
    { name: 'IntegrationErrorCodes', codes: IntegrationErrorCodes },
    { name: 'SubscriptionErrorCodes', codes: SubscriptionErrorCodes },
    { name: 'SubscriptionRefferalErrorCodes', codes: SubscriptionRefferalErrorCodes },
    { name: 'SupportTicketErrorCodes', codes: SupportTicketErrorCodes },
    { name: 'WaitlistErrorCodes', codes: WaitlistErrorCodes },
    { name: 'NotificationErrorCodes', codes: NotificationErrorCodes },
    { name: 'StaffErrorCodes', codes: StaffErrorCodes },
    { name: 'LeaderboardsErrorCodes', codes: LeaderboardsErrorCodes },
    { name: 'AchievementsErrorCodes', codes: AchievementsErrorCodes },
    { name: 'ChallengesSettingsCodes', codes: ChallengesSettingsCodes },
    { name: 'WagersErrorCodes', codes: WagersErrorCodes },
    { name: 'CasinoProviderErrorCodes', codes: CasinoProviderErrorCodes },
    { name: 'InventoryErrorCodes', codes: InventoryErrorCodes },
    { name: 'LiveStreamsErrorCodes', codes: LiveStreamsErrorCodes },
  ];

  const codeToSources: Record<string, string[]> = {};
  ErrorCodeSources.forEach(({ name, codes }) => {
    Object.values(codes).forEach((code) => {
      if (!codeToSources[code]) {
        codeToSources[code] = [name];
      } else {
        codeToSources[code].push(name);
      }
    });
  });

  const duplicates = Object.entries(codeToSources)
    .filter(([_, sources]) => sources.length > 1)
    .map(([code, sources]) => `Code "${code}" found in: ${sources.join(', ')}`);

  if (duplicates.length > 0) {
    throw new Error(`Duplicate error codes detected across domains:\n${duplicates.join('\n')}`);
  }
}

const ErrorCodeRegistry = {
  ...AuthErrorCodes,
  ...StoreErrorCodes,
  ...UserErrorCodes,
  ...PaymentErrorCodes,
  ...SystemErrorCodes,
  ...RoleErrorCodes,
  ...CreatorErrorCodes,
  ...EventErrorCodes,
  ...OAuthErrorCodes,
  ...WalletErrorCodes,
  ...TransactionErrorCodes,
  ...ExclusiveOffersErrorCodes,
  ...ChallengesErrorCodes,
  ...FaqErrorCodes,
  ...LootboxesErrorCodes,
  ...IntegrationErrorCodes,
  ...SubscriptionErrorCodes,
  ...SubscriptionRefferalErrorCodes,
  ...RaffleErrorCodes,
  ...StoreOrderErrorCodes,
  ...SupportTicketErrorCodes,
  ...WaitlistErrorCodes,
  ...NotificationErrorCodes,
  ...StaffErrorCodes,
  ...LeaderboardsErrorCodes,
  ...AchievementsErrorCodes,
  ...ChallengesSettingsCodes,
  ...WagersErrorCodes,
  ...CasinoProviderErrorCodes,
  ...InventoryErrorCodes,
  ...LiveStreamsErrorCodes,
};

export type ErrorCode = (typeof ErrorCodeRegistry)[keyof typeof ErrorCodeRegistry];

export function isValidErrorCode(code: string): code is ErrorCode {
  return code in ErrorCodeRegistry;
}
