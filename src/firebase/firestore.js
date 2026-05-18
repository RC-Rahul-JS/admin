// admin/src/firebase/firestore.js
import {
  ref, get, push, set, update, remove, child, serverTimestamp
} from 'firebase/database';
import { db } from './config';

// ─── Get all documents (with optional query options) ─────────────────────────
export const getDocuments = async (collectionName, options = {}) => {
  const { filters = [], sortBy = null, sortOrder = 'asc', limitTo = null } = options;
  const snapshot = await get(ref(db, collectionName));
  if (!snapshot.exists()) return [];

  const data = snapshot.val();
  // Convert object of objects to array
  let results = Object.keys(data).map(key => ({
    id: key,
    ...data[key]
  }));

  // Apply filters manually
  filters.forEach(({ field, op, value }) => {
    results = results.filter(item => {
      if (op === '==') return item[field] === value;
      if (op === '>') return item[field] > value;
      if (op === '<') return item[field] < value;
      if (op === '>=') return item[field] >= value;
      if (op === '<=') return item[field] <= value;
      if (op === '!=') return item[field] !== value;
      return true;
    });
  });

  // Apply sorting manually
  if (sortBy) {
    results.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      // Handle missing values
      if (aVal === undefined) aVal = '';
      if (bVal === undefined) bVal = '';

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Apply limit manually
  if (limitTo) {
    results = results.slice(0, limitTo);
  }

  return results;
};

// ─── Get single document by ID ───────────────────────────────────────────────
export const getDocumentById = async (collectionName, id) => {
  const snapshot = await get(child(ref(db), `${collectionName}/${id}`));
  if (!snapshot.exists()) return null;
  return { id: snapshot.key, ...snapshot.val() };
};

// ─── Get document by a specific field value ──────────────────────────────────
export const getDocumentByField = async (collectionName, field, value) => {
  const snapshot = await get(ref(db, collectionName));
  if (!snapshot.exists()) return null;
  
  const data = snapshot.val();
  const matchKey = Object.keys(data).find(key => data[key][field] === value);
  
  if (!matchKey) return null;
  return { id: matchKey, ...data[matchKey] };
};

// ─── Add document (auto ID) ──────────────────────────────────────────────────
export const addDocument = async (collectionName, data) => {
  const newRef = push(ref(db, collectionName));
  await set(newRef, {
    ...data,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  return newRef.key;
};

// ─── Set document (custom ID) ────────────────────────────────────────────────
export const setDocument = async (collectionName, id, data) => {
  await update(ref(db, `${collectionName}/${id}`), {
    ...data,
    updatedAt: Date.now(),
  });
};

// ─── Update document ─────────────────────────────────────────────────────────
export const updateDocument = async (collectionName, id, data) => {
  await update(ref(db, `${collectionName}/${id}`), {
    ...data,
    updatedAt: Date.now(),
  });
};

// ─── Delete document ─────────────────────────────────────────────────────────
export const deleteDocument = async (collectionName, id) => {
  await remove(ref(db, `${collectionName}/${id}`));
};

// ─── Get collection count ────────────────────────────────────────────────────
export const getCollectionCount = async (collectionName, filters = []) => {
  const docs = await getDocuments(collectionName, { filters });
  return docs.length;
};
