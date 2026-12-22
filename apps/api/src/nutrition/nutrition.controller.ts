import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import {
  interpretFoodSchema,
  type Ingredient,
  type InterpretFoodInput,
} from '@planner/shared';
import { NutritionService } from './nutrition.service.js';

@Controller('nutrition')
export class NutritionController {
  constructor(
    @Inject(NutritionService) private readonly nutrition: NutritionService,
  ) {}

  @Post('interpret')
  @HttpCode(200)
  interpret(
    @Body({ schema: interpretFoodSchema }) { text }: InterpretFoodInput,
  ): Promise<Ingredient[]> {
    return this.nutrition.interpret(text);
  }
}
