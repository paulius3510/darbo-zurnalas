import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  toMaterialDoc,
  toProjectDoc,
  toWorkEntryDoc,
  type MaterialDoc,
  type ProjectDoc,
  type WorkEntryDoc,
} from './documents';

export interface PublicProjectData {
  project: ProjectDoc;
  workEntries: WorkEntryDoc[];
  materials: MaterialDoc[];
}

export interface AllData {
  projects: ProjectDoc[];
  workEntries: WorkEntryDoc[];
  materials: MaterialDoc[];
}

export async function getAllData(uid: string): Promise<AllData> {
  const [projectsSnap, workSnap, materialsSnap] = await Promise.all([
    getDocs(query(collection(db, 'projects'), where('uid', '==', uid))),
    getDocs(query(collection(db, 'workEntries'), where('uid', '==', uid))),
    getDocs(query(collection(db, 'materials'), where('uid', '==', uid))),
  ]);

  return {
    projects: projectsSnap.docs.map((d) => d.data() as ProjectDoc),
    workEntries: workSnap.docs.map((d) => d.data() as WorkEntryDoc),
    materials: materialsSnap.docs.map((d) => d.data() as MaterialDoc),
  };
}

export async function getPublicProjectData(projectId: string): Promise<PublicProjectData | null> {
  const projectSnap = await getDoc(doc(db, 'projects', projectId));
  if (!projectSnap.exists()) return null;

  const [workSnap, materialsSnap] = await Promise.all([
    getDocs(query(collection(db, 'workEntries'), where('projectId', '==', projectId))),
    getDocs(query(collection(db, 'materials'), where('projectId', '==', projectId))),
  ]);

  return {
    project: projectSnap.data() as ProjectDoc,
    workEntries: workSnap.docs.map((d) => d.data() as WorkEntryDoc),
    materials: materialsSnap.docs.map((d) => d.data() as MaterialDoc),
  };
}

export async function saveProject(project: ProjectDoc): Promise<void> {
  await setDoc(doc(db, 'projects', project.id), toProjectDoc(project));
}

export async function deleteProject(id: string): Promise<void> {
  await deleteDoc(doc(db, 'projects', id));
}

export async function saveWorkEntry(entry: WorkEntryDoc): Promise<void> {
  await setDoc(doc(db, 'workEntries', entry.id), toWorkEntryDoc(entry));
}

export async function deleteWorkEntry(id: string): Promise<void> {
  await deleteDoc(doc(db, 'workEntries', id));
}

export async function saveMaterial(material: MaterialDoc): Promise<void> {
  await setDoc(doc(db, 'materials', material.id), toMaterialDoc(material));
}

export async function deleteMaterial(id: string): Promise<void> {
  await deleteDoc(doc(db, 'materials', id));
}

export async function saveChanges(changes: {
  workEntries: WorkEntryDoc[];
  materials: MaterialDoc[];
  deletedWorkEntryIds: string[];
  deletedMaterialIds: string[];
}): Promise<void> {
  const batch = writeBatch(db);
  changes.workEntries.forEach(e => batch.set(doc(db, 'workEntries', e.id), toWorkEntryDoc(e)));
  changes.materials.forEach(m => batch.set(doc(db, 'materials', m.id), toMaterialDoc(m)));
  changes.deletedWorkEntryIds.forEach(id => batch.delete(doc(db, 'workEntries', id)));
  changes.deletedMaterialIds.forEach(id => batch.delete(doc(db, 'materials', id)));
  await batch.commit();
}
