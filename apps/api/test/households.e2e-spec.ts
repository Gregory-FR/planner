import { TestApp } from './support/test-app.js';

describe('Accounts and households', () => {
  let t: TestApp;
  beforeAll(async () => {
    t = await TestApp.start(undefined, {
      SIGNUP_ALLOWED_EMAILS: 'greg@home.test,cleo@home.test,dora@home.test',
    });
  });
  afterAll(() => t.stop());

  const tokenFrom = (url: string) => url.split('/').at(-1)!;

  it('keeps private routes private', async () => {
    await t.client().get('/api/household').expect(401);
    await t.client().get('/api/health').expect(200);
  });

  it('lets a user log back in after logging out', async () => {
    const dora = await t.signUp('dora');
    await dora.post('/api/auth/sign-out').send({}).expect(200);
    await dora.get('/api/household').expect(401);
    await dora
      .post('/api/auth/sign-in/email')
      .send({ email: 'dora@home.test', password: 'wrong-password' })
      .expect(401);
    await dora
      .post('/api/auth/sign-in/email')
      .send({ email: 'dora@home.test', password: 'correct-horse' })
      .expect(200);
    await dora.get('/api/household').expect(200);
  });

  it('creates only one household when first requests race', async () => {
    const cleo = await t.signUp('cleo');
    const responses = await Promise.all(
      Array.from({ length: 4 }, () => cleo.get('/api/household')),
    );
    expect(new Set(responses.map((r) => r.body.id)).size).toBe(1);
  });

  it('shares a household with an invited family member', async () => {
    const stranger = {
      name: 'anna',
      email: 'anna@home.test',
      password: 'correct-horse',
    };
    await t.client().post('/api/auth/sign-up/email').send(stranger).expect(403);

    const greg = await t.signUp('greg');
    const invite = await greg
      .post('/api/invitations')
      .send({ email: 'Anna@home.test' })
      .expect(201);
    const token = tokenFrom(invite.body.url);
    expect(t.mailer.sent.at(-1)).toMatchObject({ to: 'anna@home.test' });
    expect(t.mailer.sent.at(-1)!.text).toContain(token);

    const details = await t
      .client()
      .get(`/api/invitations/${token}`)
      .expect(200);
    expect(details.body).toEqual({
      email: 'anna@home.test',
      invitedBy: 'greg',
    });

    const anna = await t.signUp('anna');
    await anna.post(`/api/invitations/${token}/accept`).expect(201);
    const mine = await greg.get('/api/household');
    const hers = await anna.get('/api/household');
    expect(hers.body.id).toBe(mine.body.id);
    expect(mine.body.members.map((m: { name: string }) => m.name)).toEqual([
      'greg',
      'anna',
    ]);

    // One use only.
    await anna.post(`/api/invitations/${token}/accept`).expect(404);
  });

  it('saves settings and rejects bad ones', async () => {
    const client = t.client();
    await client
      .post('/api/auth/sign-in/email')
      .send({ email: 'dora@home.test', password: 'correct-horse' });
    const saved = await client
      .patch('/api/household')
      .send({ timeZone: 'America/Toronto', emailWeekday: 5 })
      .expect(200);
    expect(saved.body).toMatchObject({
      timeZone: 'America/Toronto',
      emailWeekday: 5,
      emailHour: 9,
    });
    await client
      .patch('/api/household')
      .send({ timeZone: 'Mars/Base' })
      .expect(400);
    await client.patch('/api/household').send({ emailHour: 24 }).expect(400);
  });
});
