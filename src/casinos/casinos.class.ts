export abstract class CasinoProviderService {
  public abstract syncLeaderboard(casinoConnectionId: string): Promise<void>;
}
