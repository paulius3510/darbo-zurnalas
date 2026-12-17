import { describe, expect, it } from 'vitest';
import { planImport } from '../src/importPlan';

const today = '2026-12-17';

const project = () => ({
  workEntries: [
    { id: 'w1', date: '2026-12-01', startTime: '08:00', endTime: '16:00', hours: 7.5, notes: 'Lagði flísar' },
    { id: 'w2', date: '2026-12-02', startTime: '08:00', endTime: '12:00', hours: 4, notes: '' },
  ],
  materials: [
    { id: 'm1', date: '2026-12-01', name: 'Flísalím', quantity: '2 pokar', amount: 9000 },
    { id: 'm2', date: '2026-12-03', name: 'Flísalím', quantity: '1 poki', amount: 4500 },
    { id: 'm3', date: '2026-12-05', name: 'Flísalím', quantity: '3 pokar', amount: 13500 },
  ],
});

const newIds = () => {
  let n = 0;
  return () => `n${++n}`;
};

const plan = (data: unknown, p = project()) => planImport(data, p, newIds(), today);

describe('planImport', () => {
  it('sujungia medžiagas: vieną pataiso, kitas ištrina, nenurodytus laukus palieka', () => {
    const result = plan({ efni: [{ id: 'm1', dags: '2026-12-05', magn: '6 pokar', verd: 27000 }], eyda: ['m2', 'm3'] });
    const merged = { id: 'm1', date: '2026-12-05', name: 'Flísalím', quantity: '6 pokar', amount: 27000 };
    expect(result).toEqual({
      workEntries: project().workEntries,
      materials: [merged],
      added: { workEntries: [], materials: [] },
      changed: { workEntries: [], materials: [merged] },
      deleted: { workEntries: [], materials: ['m2', 'm3'] },
    });
  });

  it('leidžia išvalyti lauką tuščia reikšme', () => {
    const result = plan({ vinna: [{ id: 'w1', athugasemd: '' }] });
    expect('missing' in result ? null : result.workEntries[0].notes).toBe('');
  });

  it('pakeitus laiką perskaičiuoja valandas', () => {
    const result = plan({ vinna: [{ id: 'w2', lok: '15:30' }] });
    expect('missing' in result ? null : result.changed.workEntries).toEqual([
      { id: 'w2', date: '2026-12-02', startTime: '08:00', endTime: '15:30', hours: 7.5, notes: '' },
    ]);
  });

  it('nurodytos valandos svarbesnės už apskaičiuotas', () => {
    const result = plan({ vinna: [{ id: 'w2', lok: '15:30', stundir: 6 }] });
    expect('missing' in result ? null : result.workEntries[1].hours).toBe(6);
  });

  it('nekeičiant laiko valandų neperskaičiuoja', () => {
    const result = plan({ vinna: [{ id: 'w1', athugasemd: 'Fúgaði' }] });
    expect('missing' in result ? null : result.workEntries[0].hours).toBe(7.5);
  });

  it.each([
    ['nežinomas medžiagos ID', { efni: [{ id: 'zzz', verd: 1 }] }, ['zzz']],
    ['medžiagos ID tarp darbo valandų', { vinna: [{ id: 'm1', stundir: 2 }] }, ['m1']],
    ['darbo ID tarp medžiagų', { efni: [{ id: 'w1', verd: 1 }] }, ['w1']],
    ['nežinomas ID trynimui', { eyda: ['m1', 'xxx'] }, ['xxx']],
  ])('atmeta, jei %s', (_, data, missing) => {
    expect(plan(data)).toEqual({ missing });
  });

  it('trynimas svarbesnis už pataisymą', () => {
    const result = plan({ efni: [{ id: 'm2', verd: 1 }], delete: ['m2'] });
    expect('missing' in result ? null : [result.materials.map(m => m.id), result.changed.materials, result.deleted.materials])
      .toEqual([['m1', 'm3'], [], ['m2']]);
  });

  it('naujus įrašus prideda kaip anksčiau, valandas paverčia skaičiumi', () => {
    const result = plan({
      efni: [{ heiti: 'Flísar', magn: '10 m²', verd: 50000 }, { name: 'Fúga', amount: '3200' }],
      vinna: [{ dags: '2026-12-10', byrjun: '07:30', lok: '15:00' }, { stundir: '6' }],
    });
    if ('missing' in result) throw new Error('netikėtai atmesta');
    expect(result.added).toEqual({
      materials: [
        { id: expect.any(String), date: today, name: 'Flísar', quantity: '10 m²', amount: 50000 },
        { id: expect.any(String), date: today, name: 'Fúga', quantity: '', amount: 3200 },
      ],
      workEntries: [
        { id: expect.any(String), date: '2026-12-10', startTime: '07:30', endTime: '15:00', hours: 7.5, notes: '' },
        { id: expect.any(String), date: today, startTime: '08:00', endTime: '16:00', hours: 6, notes: '' },
      ],
    });
    const ids = [...result.added.materials, ...result.added.workEntries].map(e => e.id);
    expect(new Set(ids).size).toBe(4);
    expect(result.materials.slice(0, 3)).toEqual(project().materials);
    expect(result.materials.slice(3)).toEqual(result.added.materials);
    expect(result.workEntries.slice(2)).toEqual(result.added.workEntries);
  });

  it.each([
    ['tuščias objektas', {}],
    ['eyda ne sąrašas', { eyda: 'm2' }],
    ['efni ne sąrašas', { efni: { heiti: 'x' } }],
    ['efni elementas ne objektas', { efni: ['x'] }],
    ['ne objektas', [1, 2]],
  ])('neteisingą formatą atmeta: %s', (_, data) => {
    expect(() => plan(data)).toThrow();
  });

  it('nekeičia perduoto projekto', () => {
    const p = project();
    plan({ efni: [{ id: 'm1', verd: 1 }], vinna: [{ id: 'w2', lok: '17:00' }], eyda: ['m3'] }, p);
    expect(p).toEqual(project());
  });
});
