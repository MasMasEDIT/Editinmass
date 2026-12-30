import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  PORTFOLIO_ITEMS,
  type PortfolioCategory,
  type PortfolioItem,
} from '../data/editinmas';
import { OperationType, db, handleFirestoreError } from './firebase';

export const PORTFOLIO_COLLECTION = 'portfolio';

// Regex and length constants synced verbatim with firebase-blueprint.json and firestore.rules
export const PORTFOLIO_RULES = {
  titleMin: 2,
  titleMax: 80,
  subtitleMin: 2,
  subtitleMax: 80,
  descriptionMin: 4,
  descriptionMax: 500,
  imageMin: 1,
  imageMax: 500,
  imagePattern: /^(https:\/\/[^\s]+|\/[a-zA-Z0-9_./\-]+)$/,
  projectUrlMax: 500,
  projectUrlPattern: /^(|https:\/\/[^\s]+)$/,
  sortOrderMin: 0,
  sortOrderMax: 10000,
  allowedCategories: ['Video', 'Sosmed', 'Desain', 'PPT'] as Exclude<
    PortfolioCategory,
    'Semua'
  >[],
};

export interface PortfolioDraft {
  title: string;
  category: Exclude<PortfolioCategory, 'Semua'>;
  subtitle: string;
  description: string;
  image: string;
  projectUrl: string;
  featured: boolean;
  sortOrder: number;
}

export const LOCAL_ASSET_PRESETS = [
  { label: 'Take Cinematic (KO.png)', path: '/img/KO.png' },
  { label: 'Cinematic Rain (cine.PNG)', path: '/img/cine.PNG' },
  { label: 'Rain Clean (Eko.PNG)', path: '/img/Eko.PNG' },
  { label: 'TikTok & Reels (TIKTOK.png)', path: '/img/TIKTOK.png' },
  { label: 'Banner Event (Banner.png)', path: '/img/Banner.png' },
  { label: 'PPT Presentasi (PPT.png)', path: '/img/PPT.png' },
];

/**
 * Converts common Google Drive sharing URLs into direct embeddable image URLs.
 */
export function normalizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_\-]+)/);
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_\-]+)/);
  if (driveOpenMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveOpenMatch[1]}`;
  }

  return trimmed;
}

export function validatePortfolioDraft(draft: PortfolioDraft): string | null {
  const title = draft.title.trim();
  const subtitle = draft.subtitle.trim();
  const description = draft.description.trim();
  const image = normalizeImageUrl(draft.image);
  const projectUrl = draft.projectUrl.trim();

  if (title.length < PORTFOLIO_RULES.titleMin || title.length > PORTFOLIO_RULES.titleMax) {
    return `Judul karya harus ${PORTFOLIO_RULES.titleMin}-${PORTFOLIO_RULES.titleMax} karakter.`;
  }
  if (!PORTFOLIO_RULES.allowedCategories.includes(draft.category)) {
    return 'Kategori karya tidak valid.';
  }
  if (subtitle.length < PORTFOLIO_RULES.subtitleMin || subtitle.length > PORTFOLIO_RULES.subtitleMax) {
    return `Subjudul harus ${PORTFOLIO_RULES.subtitleMin}-${PORTFOLIO_RULES.subtitleMax} karakter.`;
  }
  if (
    description.length < PORTFOLIO_RULES.descriptionMin ||
    description.length > PORTFOLIO_RULES.descriptionMax
  ) {
    return `Deskripsi harus ${PORTFOLIO_RULES.descriptionMin}-${PORTFOLIO_RULES.descriptionMax} karakter.`;
  }
  if (
    image.length < PORTFOLIO_RULES.imageMin ||
    image.length > PORTFOLIO_RULES.imageMax ||
    !PORTFOLIO_RULES.imagePattern.test(image)
  ) {
    return 'URL gambar harus diawali https:// atau path lokal seperti /img/nama-file.png (tanpa spasi, maks. 500 karakter).';
  }
  if (
    projectUrl.length > PORTFOLIO_RULES.projectUrlMax ||
    !PORTFOLIO_RULES.projectUrlPattern.test(projectUrl)
  ) {
    return 'Tautan proyek/video harus kosong atau diawali https:// (maks. 500 karakter).';
  }
  if (
    !Number.isFinite(draft.sortOrder) ||
    draft.sortOrder < PORTFOLIO_RULES.sortOrderMin ||
    draft.sortOrder > PORTFOLIO_RULES.sortOrderMax
  ) {
    return `Urutan tampil harus angka antara ${PORTFOLIO_RULES.sortOrderMin} dan ${PORTFOLIO_RULES.sortOrderMax}.`;
  }
  return null;
}

function generateDocId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Date.now().toString(36);
  return `${slug || 'karya'}-${suffix}`;
}

export async function fetchPortfolioItems(): Promise<PortfolioItem[]> {
  try {
    const q = query(
      collection(db, PORTFOLIO_COLLECTION),
      orderBy('sortOrder', 'asc'),
      limit(50),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        title: String(data.title ?? ''),
        category: data.category as Exclude<PortfolioCategory, 'Semua'>,
        subtitle: String(data.subtitle ?? ''),
        description: String(data.description ?? ''),
        image: String(data.image ?? ''),
        alt: String(data.title ?? 'Karya Editin Mas'),
        projectUrl: typeof data.projectUrl === 'string' ? data.projectUrl : '',
        featured: Boolean(data.featured),
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 10,
        ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PORTFOLIO_COLLECTION);
  }
}

export async function createPortfolioItem(
  draft: PortfolioDraft,
  ownerId: string,
): Promise<string> {
  const validationError = validatePortfolioDraft(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const normalizedImage = normalizeImageUrl(draft.image);
  const itemId = generateDocId(draft.title);
  const path = `${PORTFOLIO_COLLECTION}/${itemId}`;

  try {
    await setDoc(doc(db, PORTFOLIO_COLLECTION, itemId), {
      title: draft.title.trim(),
      category: draft.category,
      subtitle: draft.subtitle.trim(),
      description: draft.description.trim(),
      image: normalizedImage,
      projectUrl: draft.projectUrl.trim(),
      featured: Boolean(draft.featured),
      sortOrder: Math.round(draft.sortOrder),
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return itemId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePortfolioItem(
  itemId: string,
  draft: PortfolioDraft,
): Promise<void> {
  const validationError = validatePortfolioDraft(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const normalizedImage = normalizeImageUrl(draft.image);
  const path = `${PORTFOLIO_COLLECTION}/${itemId}`;

  try {
    await updateDoc(doc(db, PORTFOLIO_COLLECTION, itemId), {
      title: draft.title.trim(),
      category: draft.category,
      subtitle: draft.subtitle.trim(),
      description: draft.description.trim(),
      image: normalizedImage,
      projectUrl: draft.projectUrl.trim(),
      featured: Boolean(draft.featured),
      sortOrder: Math.round(draft.sortOrder),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePortfolioItem(itemId: string): Promise<void> {
  const path = `${PORTFOLIO_COLLECTION}/${itemId}`;
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTION, itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicitly invoked only by an authenticated admin to copy starter works into Firestore.
 */
export async function seedDefaultPortfolio(ownerId: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    PORTFOLIO_ITEMS.forEach((item, index) => {
      const ref = doc(db, PORTFOLIO_COLLECTION, item.id);
      batch.set(ref, {
        title: item.title,
        category: item.category,
        subtitle: item.subtitle,
        description: item.description,
        image: item.image,
        projectUrl: '',
        featured: Boolean(item.featured),
        sortOrder: (index + 1) * 10,
        ownerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PORTFOLIO_COLLECTION);
  }
}
