import { CalorieDatabase, type CalorieMatch } from './calorie-database.js';

/** Used when no calorie database is configured. */
export class EmptyCalorieDatabase extends CalorieDatabase {
  search(): Promise<CalorieMatch[]> {
    return Promise.resolve([]);
  }
}
