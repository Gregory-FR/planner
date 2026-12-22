/** Remembers sent weekly emails. Also serves as the injection token. */
export abstract class WeeklyEmailRepository {
  /** Reserves an email; false when it was already sent or reserved. */
  abstract claim(userId: string, weekStart: string): Promise<boolean>;
  /** Gives a reservation back after a failure, so it can be retried. */
  abstract release(userId: string, weekStart: string): Promise<void>;
}
