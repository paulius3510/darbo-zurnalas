import type { MaterialDoc, WorkEntryDoc } from './api/documents';

type WorkEntry = Omit<WorkEntryDoc, 'projectId' | 'uid'>;
type MaterialEntry = Omit<MaterialDoc, 'projectId' | 'uid'>;
type Item = Record<string, unknown>;

export type ImportPlan = {
  workEntries: WorkEntry[];
  materials: MaterialEntry[];
  added: { workEntries: WorkEntry[]; materials: MaterialEntry[] };
  changed: { workEntries: WorkEntry[]; materials: MaterialEntry[] };
  deleted: { workEntries: string[]; materials: string[] };
};

export const calculateHours = (start: string, end: string): number => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const diff = (eh * 60 + em) - (sh * 60 + sm);
  return Math.max(0, Math.round(diff / 60 * 100) / 100);
};

const isItem = (v: unknown): v is Item => typeof v === 'object' && v !== null && !Array.isArray(v);

const list = (v: unknown): unknown[] => {
  if (v === undefined) return [];
  if (!Array.isArray(v)) throw new Error('format');
  return v;
};

const items = (v: unknown): Item[] => {
  const l = list(v);
  if (!l.every(isItem)) throw new Error('format');
  return l;
};

const field = (item: Item, is: string, en: string) => item[is] ?? item[en];
const text = (v: unknown, current: string) => (v === undefined ? current : String(v));

export function planImport(
  data: unknown,
  project: { workEntries: WorkEntry[]; materials: MaterialEntry[] },
  newId: () => string,
  today: string,
): ImportPlan | { missing: string[] } {
  if (!isItem(data)) throw new Error('format');
  const efni = items(data.efni);
  const vinna = items(data.vinna);
  const eyda = new Set(list(data.eyda ?? data.delete).map(String));
  if (!efni.length && !vinna.length && !eyda.size) throw new Error('format');

  const materialIds = new Set(project.materials.map(m => m.id));
  const workIds = new Set(project.workEntries.map(e => e.id));
  const missing = [
    ...efni.filter(m => m.id !== undefined && !materialIds.has(String(m.id))).map(m => String(m.id)),
    ...vinna.filter(w => w.id !== undefined && !workIds.has(String(w.id))).map(w => String(w.id)),
    ...[...eyda].filter(id => !materialIds.has(id) && !workIds.has(id)),
  ];
  if (missing.length) return { missing };

  const materialEdits = new Map(efni.filter(m => m.id !== undefined).map(m => [String(m.id), m]));
  const workEdits = new Map(vinna.filter(w => w.id !== undefined).map(w => [String(w.id), w]));

  const changedMaterials: MaterialEntry[] = [];
  const materials = project.materials.filter(m => !eyda.has(m.id)).map(m => {
    const edit = materialEdits.get(m.id);
    if (!edit) return m;
    const amount = field(edit, 'verd', 'amount');
    const next = {
      ...m,
      date: text(field(edit, 'dags', 'date'), m.date),
      name: text(field(edit, 'heiti', 'name'), m.name),
      quantity: text(field(edit, 'magn', 'quantity'), m.quantity),
      amount: amount === undefined ? m.amount : Number(amount) || 0,
    };
    changedMaterials.push(next);
    return next;
  });

  const changedWork: WorkEntry[] = [];
  const workEntries = project.workEntries.filter(e => !eyda.has(e.id)).map(e => {
    const edit = workEdits.get(e.id);
    if (!edit) return e;
    const startTime = text(field(edit, 'byrjun', 'start'), e.startTime);
    const endTime = text(field(edit, 'lok', 'end'), e.endTime);
    const hours = field(edit, 'stundir', 'hours');
    const timesChanged = startTime !== e.startTime || endTime !== e.endTime;
    const next = {
      ...e,
      date: text(field(edit, 'dags', 'date'), e.date),
      startTime,
      endTime,
      hours: hours !== undefined ? Number(hours) || 0 : timesChanged ? calculateHours(startTime, endTime) : e.hours,
      notes: text(field(edit, 'athugasemd', 'notes'), e.notes),
    };
    changedWork.push(next);
    return next;
  });

  const addedMaterials = efni.filter(m => m.id === undefined).map(m => ({
    id: newId(),
    date: String(field(m, 'dags', 'date') || today),
    name: String(field(m, 'heiti', 'name') || ''),
    quantity: String(field(m, 'magn', 'quantity') || ''),
    amount: Number(field(m, 'verd', 'amount')) || 0,
  }));

  const addedWork = vinna.filter(w => w.id === undefined).map(w => {
    const startTime = String(field(w, 'byrjun', 'start') || '08:00');
    const endTime = String(field(w, 'lok', 'end') || '16:00');
    return {
      id: newId(),
      date: String(field(w, 'dags', 'date') || today),
      startTime,
      endTime,
      hours: Number(field(w, 'stundir', 'hours')) || calculateHours(startTime, endTime),
      notes: String(field(w, 'athugasemd', 'notes') || ''),
    };
  });

  return {
    workEntries: [...workEntries, ...addedWork],
    materials: [...materials, ...addedMaterials],
    added: { workEntries: addedWork, materials: addedMaterials },
    changed: { workEntries: changedWork, materials: changedMaterials },
    deleted: {
      workEntries: project.workEntries.filter(e => eyda.has(e.id)).map(e => e.id),
      materials: project.materials.filter(m => eyda.has(m.id)).map(m => m.id),
    },
  };
}
