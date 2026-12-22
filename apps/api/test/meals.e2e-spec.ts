import type { Ingredient } from '@planner/shared';
import { TestApp } from './support/test-app.js';

const beef: Ingredient = {
  name: 'ground beef',
  quantity: 500,
  unit: 'g',
  calories: 1250,
  calorieSource: 'usda',
};
const beans: Ingredient = {
  name: 'kidney beans',
  quantity: 2,
  unit: 'can',
  calories: 550,
  calorieSource: 'estimate',
};
const chili = { name: 'Chili', portions: 4, ingredients: [beef, beans] };

describe('Meals and calendar', () => {
  let t: TestApp;
  let greg: Awaited<ReturnType<TestApp['signUp']>>;
  let outsider: typeof greg;
  beforeAll(async () => {
    t = await TestApp.start();
    greg = await t.signUp('greg');
    outsider = await t.signUp('outsider');
  });
  afterAll(() => t.stop());

  const plannedOn = async (client: typeof greg, date: string) =>
    (await client.get(`/api/planned-meals?from=${date}&to=${date}`).expect(200))
      .body;

  it('interprets typed food without any outside service', async () => {
    const { body } = await greg
      .post('/api/nutrition/interpret')
      .send({ text: '2 eggs' })
      .expect(200);
    expect(body).toMatchObject([{ name: 'eggs', quantity: 2, calories: null }]);
    await t
      .client()
      .post('/api/nutrition/interpret')
      .send({ text: 'x' })
      .expect(401);
  });

  it('saves, edits and lists meals with calories per portion', async () => {
    const { body: meal } = await greg
      .post('/api/meals')
      .send(chili)
      .expect(201);
    expect(meal).toMatchObject({ name: 'Chili', caloriesPerPortion: 450 });
    const { body: edited } = await greg
      .put(`/api/meals/${meal.id}`)
      .send({ ...chili, portions: 6 })
      .expect(200);
    expect(edited.caloriesPerPortion).toBe(300);
    expect((await greg.get('/api/meals')).body).toHaveLength(1);
    await greg
      .post('/api/meals')
      .send({ ...chili, ingredients: [] })
      .expect(400);
  });

  it('plans several meals a day, scaled to the portions made', async () => {
    const { body: meal } = await greg.post('/api/meals').send(chili);
    const date = '2026-12-22';
    await greg
      .post('/api/planned-meals')
      .send({ kind: 'saved', date, mealId: meal.id, portions: 2 })
      .expect(201);
    await greg
      .post('/api/planned-meals')
      .send({
        kind: 'manual',
        date,
        name: 'Snack',
        portions: 1,
        ingredients: [beans],
      })
      .expect(201);

    const planned = await plannedOn(greg, date);
    expect(planned).toHaveLength(2);
    expect(planned[0]).toMatchObject({
      date,
      name: 'Chili',
      portions: 2,
      calories: 900,
      caloriesPerPortion: 450,
      ingredients: [{ quantity: 250 }, { quantity: 1 }],
    });
    expect(planned[1]).toMatchObject({
      name: 'Snack',
      mealId: null,
      calories: 550,
    });
  });

  it('keeps the calendar when a saved meal is deleted', async () => {
    const { body: meal } = await greg
      .post('/api/meals')
      .send({ ...chili, name: 'Old' });
    const date = '2026-12-23';
    const plan = { kind: 'saved', date, mealId: meal.id, portions: 1 };
    await greg.post('/api/planned-meals').send(plan).expect(201);
    await greg.delete(`/api/meals/${meal.id}`).expect(204);
    expect(
      (await greg.get('/api/meals')).body.map((m: { name: string }) => m.name),
    ).not.toContain('Old');
    const [planned] = await plannedOn(greg, date);
    expect(planned.name).toBe('Old');
    await greg.post('/api/planned-meals').send(plan).expect(404);
    await greg.delete(`/api/planned-meals/${planned.id}`).expect(204);
    expect(await plannedOn(greg, date)).toEqual([]);
  });

  it('never lets another household see or touch meals', async () => {
    const { body: meal } = await greg.post('/api/meals').send(chili);
    const [planned] = await plannedOn(greg, '2026-12-22');
    expect((await outsider.get('/api/meals')).body).toEqual([]);
    expect(await plannedOn(outsider, '2026-12-22')).toEqual([]);
    await outsider.put(`/api/meals/${meal.id}`).send(chili).expect(404);
    await outsider.delete(`/api/meals/${meal.id}`).expect(404);
    await outsider.delete(`/api/planned-meals/${planned.id}`).expect(404);
    await outsider
      .post('/api/planned-meals')
      .send({ kind: 'saved', date: '2026-12-22', mealId: meal.id, portions: 1 })
      .expect(404);
  });

  it('brings a new family member’s own meals into the shared calendar', async () => {
    const anna = await t.signUp('anna');
    await anna.post('/api/meals').send({ ...chili, name: 'Anna’s soup' });
    await anna.post('/api/planned-meals').send({
      kind: 'manual',
      date: '2026-12-25',
      name: 'Feast',
      portions: 1,
      ingredients: [beef],
    });
    const { body } = await greg
      .post('/api/invitations')
      .send({ email: 'anna@home.test' });
    await anna
      .post(`/api/invitations/${body.url.split('/').at(-1)}/accept`)
      .expect(201);

    expect(
      (await greg.get('/api/meals')).body.map((m: { name: string }) => m.name),
    ).toContain('Anna’s soup');
    expect(await plannedOn(greg, '2026-12-25')).toHaveLength(1);
    expect(await plannedOn(anna, '2026-12-22')).toHaveLength(2);
  });
});
