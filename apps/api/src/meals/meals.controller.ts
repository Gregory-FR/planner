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
  Put,
} from '@nestjs/common';
import { mealInputSchema, type Meal, type MealInput } from '@planner/shared';
import {
  CurrentMember,
  type Member,
} from '../auth/current-member.decorator.js';
import { MealsService } from './meals.service.js';

@Controller('meals')
export class MealsController {
  constructor(@Inject(MealsService) private readonly meals: MealsService) {}

  @Get()
  list(@CurrentMember() { householdId }: Member): Promise<Meal[]> {
    return this.meals.list(householdId);
  }

  @Post()
  create(
    @CurrentMember() { householdId }: Member,
    @Body({ schema: mealInputSchema }) input: MealInput,
  ): Promise<Meal> {
    return this.meals.create(householdId, input);
  }

  @Put(':id')
  update(
    @CurrentMember() { householdId }: Member,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: mealInputSchema }) input: MealInput,
  ): Promise<Meal> {
    return this.meals.update(householdId, id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @CurrentMember() { householdId }: Member,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.meals.remove(householdId, id);
  }
}
