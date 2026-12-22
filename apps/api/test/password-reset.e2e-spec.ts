import { TestApp } from './support/test-app.js';

const PATH = '/api/auth/request-password-reset';

describe('Password reset', () => {
  let t: TestApp;
  let greg: Awaited<ReturnType<TestApp['signUp']>>;
  beforeAll(async () => {
    t = await TestApp.start();
    greg = await t.signUp('greg');
  });
  afterAll(() => t.stop());
  beforeEach(() => void (t.mailer.sent.length = 0));

  const reset = (token: string, newPassword: string) =>
    t.client().post('/api/auth/reset-password').send({ token, newPassword });
  const logIn = (password: string) =>
    t
      .client()
      .post('/api/auth/sign-in/email')
      .send({ email: 'greg@home.test', password });

  it('changes the password once and logs out every device', async () => {
    await t.client().post(PATH).send({ email: 'Greg@home.test' }).expect(200);
    expect(t.mailer.sent.map((m) => m.to)).toEqual(['greg@home.test']);
    const link = /http:\/\/localhost:3000\/reset-password\/(\S+)/;
    const token = link.exec(t.mailer.sent[0]!.text)![1]!;

    await reset(token, 'short').expect(400);
    await greg.get('/api/household').expect(200);
    await reset(token, 'new-password').expect(200);

    await greg.get('/api/household').expect(401);
    await logIn('correct-horse').expect(401);
    await logIn('new-password').expect(200);
    await reset(token, 'another-password').expect(400);
  });

  it('answers the same whether or not the account exists', async () => {
    const known = await t.client().post(PATH).send({ email: 'greg@home.test' });
    const unknown = await t.client().post(PATH).send({ email: 'x@home.test' });
    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
    expect(t.mailer.sent).toHaveLength(1);
  });

  it('does not reveal an account when the email fails', async () => {
    const send = vi
      .spyOn(t.mailer, 'send')
      .mockRejectedValueOnce(new Error('smtp down'));
    await t.client().post(PATH).send({ email: 'greg@home.test' }).expect(200);
    send.mockRestore();
  });
});
