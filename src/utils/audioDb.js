// IndexedDB storage for recorded audio blobs (recordings created in the browser).
import { openDB } from 'idb';

const DB = 'lexnote-audio';
const STORE = 'blobs';
let dbp;
const db = () => (dbp ||= openDB(DB, 1, { upgrade(d) { d.createObjectStore(STORE); } }));

export const saveAudioBlob = async (id, blob) => (await db()).put(STORE, blob, id);
export const getAudioBlob = async (id) => (await db()).get(STORE, id);
export const deleteAudioBlob = async (id) => (await db()).delete(STORE, id);
export const clearAudioBlobs = async () => (await db()).clear(STORE);

const DRAFT_KEY = 'unsaved-recording-draft';
export const saveRecordingDraft = async (draft) => (await db()).put(STORE, draft, DRAFT_KEY);
export const getRecordingDraft = async () => (await db()).get(STORE, DRAFT_KEY);
export const clearRecordingDraft = async () => (await db()).delete(STORE, DRAFT_KEY);
