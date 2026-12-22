export interface CalorieMatch {
  description: string;
  caloriesPer100g: number;
}

/** Looks up foods, best match first. Also serves as the injection token. */
export abstract class CalorieDatabase {
  abstract search(term: string): Promise<CalorieMatch[]>;
}
