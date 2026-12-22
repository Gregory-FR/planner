import { GeminiFoodInterpreter } from './gemini-food-interpreter.js';

const food = {
  name: 'chicken breast',
  quantity: 2,
  unit: 'lb',
  grams: 907,
  searchTerm: 'chicken breast raw',
  estimatedCaloriesPer100g: 120,
};

function reply(foods: unknown, finishReason = 'STOP') {
  return new Response(
    JSON.stringify({
      candidates: [
        {
          finishReason,
          content: { parts: [{ text: JSON.stringify({ foods }) }] },
        },
      ],
    }),
  );
}

describe('GeminiFoodInterpreter', () => {
  const make = (fetchFn: typeof fetch) =>
    new GeminiFoodInterpreter('secret-key', 'some-model', fetchFn);

  it('sends the text and returns the structured foods', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(reply([food]));
    expect(await make(fetchFn).interpret('2 lbs chiken brest')).toEqual([food]);

    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url as string).toContain('/models/some-model:generateContent');
    expect(url as string).not.toContain('secret-key');
    expect(init!.body).toContain('2 lbs chiken brest');
  });

  it('rejects errors, cut-off replies and foods that do not fit the schema', async () => {
    const bad = [
      new Response('quota', { status: 429 }),
      reply([food], 'MAX_TOKENS'),
      reply([{ ...food, unit: 'bucket' }]),
      reply([{ ...food, quantity: -1 }]),
    ];
    for (const response of bad) {
      const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(response);
      await expect(make(fetchFn).interpret('x')).rejects.toThrow();
    }
  });
});
