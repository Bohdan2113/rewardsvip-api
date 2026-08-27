export namespace RaffleRestriction {
  export class Global {
    public readonly maxEntries!: number | null;
    public readonly maxEntriesPerUser!: number | null;
    public readonly minEntriesLevel!: number | null;
  }

  export class UserLock {
    public readonly entries!: number | null;
    public readonly entriesLock!: number;
    public readonly userEntries!: number;
    public readonly experienceLevel!: number;
  }
}
