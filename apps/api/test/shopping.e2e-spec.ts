import { WeeklyEmailService } from '../src/weekly-email/weekly-email.service.js';
import { TestApp } from './support/test-app.js';

const SATURDAY_9AM_UTC = new Date('2026-12-26T09:00:00Z');

describe('Shopping list and weekly email', () => {
  let t: TestApp;
  let greg: Awaited<ReturnType<TestApp['signUp']>>;
  let weekly: WeeklyEmailService;

  beforeAll(async () => {
    t = await TestApp.start();
    weekly = t.app.get(WeeklyEmailService);
    greg = await t.signUp('greg');
    const anna = await t.signUp('anna');
    const { body } = await greg
      .post('/api/invitations')
      .send({ email: 'anna@home.test' });
    await anna.post(`/api/invitations/${body.url.split('/').at(-1)}/accept`);
    const nobody = await t.signUp('plansnothing');
    await nobody.get('/api/household');

    const plan = (date: string, name: string, quantity: number) =>
      greg
        .post('/api/planned-meals')
        .send({
          kind: 'manual',
          date,
          name: 'Dinner',
          portions: 1,
          ingredients: [
            {
              name,
              quantity,
              unit: 'g',
              calories: 100,
              calorieSource: 'manual',
            },
          ],
        })
        .expect(201);
    await plan('2026-12-26', 'too early', 1);
    await plan('2026-12-27', 'rice', 200);
    await plan('2027-01-02', 'rice', 150);
    await plan('2027-01-02', '<b>nuts</b>', 30);
    await plan('2027-01-03', 'too late', 1);
  });
  afterAll(() => t.stop());
  beforeEach(() => void (t.mailer.sent.length = 0));

  it('totals exactly seven days', async () => {
    const { body } = await greg
      .get('/api/shopping-list?from=2026-12-27')
      .expect(200);
    expect(body).toMatchObject({ from: '2026-12-27', to: '2027-01-02' });
    expect(body.items).toEqual([
      { name: '<b>nuts</b>', amounts: [{ quantity: 30, unit: 'g' }] },
      { name: 'rice', amounts: [{ quantity: 350, unit: 'g' }] },
    ]);
  });

  it('emails only the person who asks', async () => {
    await greg.post('/api/shopping-list/email?from=2026-12-27').expect(204);
    expect(t.mailer.sent.map((m) => m.to)).toEqual(['greg@home.test']);
    const { text, html } = t.mailer.sent[0]!;
    expect(text).toContain('rice: 350 g');
    expect(html).not.toContain('<b>nuts');
  });

  it('admits it when no mail server is set up', async () => {
    t.mailer.delivers = false;
    await greg.post('/api/shopping-list/email?from=2026-12-27').expect(503);
    t.mailer.delivers = true;
  });

  it('retries a failed email later without repeating the others', async () => {
    const send = vi
      .spyOn(t.mailer, 'send')
      .mockRejectedValueOnce(new Error('smtp down'));
    await weekly.sendDue(SATURDAY_9AM_UTC);
    expect(t.mailer.sent).toHaveLength(1);
    send.mockRestore();
    await weekly.sendDue(new Date('2026-12-26T09:10:00Z'));
    expect(t.mailer.sent.map((m) => m.to).sort()).toEqual([
      'anna@home.test',
      'greg@home.test',
    ]);
    await weekly.sendDue(new Date('2026-12-26T09:20:00Z'));
    expect(t.mailer.sent).toHaveLength(2);
  });

  it('stays quiet on other days', async () => {
    await weekly.sendDue(new Date('2026-12-25T09:00:00Z'));
    expect(t.mailer.sent).toEqual([]);
  });
});
