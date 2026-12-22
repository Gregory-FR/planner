import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  dateRangeSchema,
  plannedMealInputSchema,
  type DateRange,
  type PlannedMeal,
  type PlannedMealInput,
} from '@planner/shared';
import {
  CurrentMember,
  type Member,
} from '../auth/current-member.decorator.js';
import { PlannedMealsService } from './planned-meals.service.js';

@Controller('planned-meals')
export class PlannedMealsController {
  constructor(
    @Inject(PlannedMealsService)
    private readonly plannedMeals: PlannedMealsService,
  ) {}

  @Get()
  list(
    @CurrentMember() { householdId }: Member,
    @Query({ schema: dateRangeSchema }) range: DateRange,
  ): Promise<PlannedMeal[]> {
    return this.plannedMeals.list(householdId, range);
  }

  @Post()
  plan(
    @CurrentMember() { householdId }: Member,
    @Body({ schema: plannedMealInputSchema }) input: PlannedMealInput,
  ): Promise<{ id: string }> {
    return this.plannedMeals.plan(householdId, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @CurrentMember() { householdId }: Member,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.plannedMeals.remove(householdId, id);
  }
}
