/**
 * Adversarial payload test matrix synced with security_spec.md and firestore.rules.
 * Each entry asserts expected PERMISSION_DENIED behavior against the rules invariants.
 */

export interface AdversarialCase {
  id: string;
  description: string;
  path: string;
  operation: 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; emailVerified: boolean } | null;
  payload: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_BASE_PAYLOAD = {
  title: 'Take Cinematic Kampus',
  category: 'Video',
  subtitle: 'Color Grading & Transisi',
  description: 'Editing video dokumenter kampus berdurasi tiga menit.',
  image: '/img/KO.png',
  projectUrl: '',
  featured: false,
  sortOrder: 10,
  ownerId: 'admin-uid-1',
  createdAt: '__REQUEST_TIME__',
  updatedAt: '__REQUEST_TIME__',
};

const VERIFIED_ADMIN = {
  uid: 'admin-uid-1',
  email: 'dhykosyahputra@gmail.com',
  emailVerified: true,
};

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    id: '01-unauth-create',
    description: 'Anonymous client attempts to create a portfolio item',
    path: '/portfolio/hack-1',
    operation: 'create',
    auth: null,
    payload: VALID_BASE_PAYLOAD,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '02-non-admin-create',
    description: 'Verified non-admin Google user attempts to create a portfolio item',
    path: '/portfolio/hack-2',
    operation: 'create',
    auth: { uid: 'user-2', email: 'other@example.com', emailVerified: true },
    payload: { ...VALID_BASE_PAYLOAD, ownerId: 'user-2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '03-email-spoof-unverified',
    description: 'User with matching admin email but email_verified=false',
    path: '/portfolio/hack-3',
    operation: 'create',
    auth: { uid: 'spoof-1', email: 'dhykosyahputra@gmail.com', emailVerified: false },
    payload: { ...VALID_BASE_PAYLOAD, ownerId: 'spoof-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '04-shadow-field-create',
    description: 'Admin injects unexpected ghost field on create',
    path: '/portfolio/hack-4',
    operation: 'create',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, isSystemVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '05-shadow-field-update',
    description: 'Admin injects unexpected ghost field on update',
    path: '/portfolio/item-1',
    operation: 'update',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, role: 'superadmin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '06-owner-uid-spoof',
    description: 'Admin sets ownerId to another UID on create',
    path: '/portfolio/hack-6',
    operation: 'create',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, ownerId: 'someone-else' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '07-immutable-field-tamper',
    description: 'Admin attempts to overwrite immutable createdAt field',
    path: '/portfolio/item-1',
    operation: 'update',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '08-xss-image-url',
    description: 'Admin supplies javascript: URI in image field',
    path: '/portfolio/hack-8',
    operation: 'create',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, image: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '09-base64-image-blob',
    description: 'Admin attempts to store base64 image blob directly in Firestore',
    path: '/portfolio/hack-9',
    operation: 'create',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, image: 'data:image/png;base64,iVBORw0KGgo=' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '10-invalid-category-enum',
    description: 'Admin supplies category outside allowed enum',
    path: '/portfolio/hack-10',
    operation: 'create',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, category: 'Crypto' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '11-client-forged-timestamp',
    description: 'Admin submits client timestamp instead of serverTimestamp()',
    path: '/portfolio/hack-11',
    operation: 'create',
    auth: VERIFIED_ADMIN,
    payload: { ...VALID_BASE_PAYLOAD, updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '12-self-promote-admin',
    description: 'Non-admin tries to write their own /admins/{uid} document',
    path: '/admins/user-2',
    operation: 'create',
    auth: { uid: 'user-2', email: 'other@example.com', emailVerified: true },
    payload: { role: 'admin', createdAt: '__REQUEST_TIME__' },
    expected: 'PERMISSION_DENIED',
  },
];
