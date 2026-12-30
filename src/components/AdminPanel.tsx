import { type FormEvent, useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Database,
  ExternalLink,
  ImagePlus,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { type PortfolioCategory, type PortfolioItem } from '../data/editinmas';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIREBASE_CONSOLE_DATA_URL,
  auth,
  googleProvider,
  isQuotaExceededError,
} from '../lib/firebase';
import {
  LOCAL_ASSET_PRESETS,
  PORTFOLIO_RULES,
  createPortfolioItem,
  deletePortfolioItem,
  normalizeImageUrl,
  seedDefaultPortfolio,
  updatePortfolioItem,
  validatePortfolioDraft,
  type PortfolioDraft,
} from '../lib/portfolioService';
import { ResilientImage } from './ResilientImage';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  cloudItems: PortfolioItem[];
  loadingItems: boolean;
  onRefreshItems: () => Promise<void>;
}

const EMPTY_DRAFT: PortfolioDraft = {
  title: '',
  category: 'Video',
  subtitle: '',
  description: '',
  image: '',
  projectUrl: '',
  featured: false,
  sortOrder: 10,
};

export function AdminPanel({
  isOpen,
  onClose,
  authReady,
  user,
  isAdmin,
  cloudItems,
  loadingItems,
  onRefreshItems,
}: AdminPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PortfolioDraft>(EMPTY_DRAFT);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
    isQuota?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setStatusMessage(null);
      setConfirmDeleteId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const previewUrl = normalizeImageUrl(draft.image);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setStatusMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text:
          error instanceof Error && error.message.includes('popup-closed')
            ? 'Login Google dibatalkan sebelum selesai.'
            : 'Gagal masuk dengan Google. Pastikan pop-up browser tidak diblokir.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setStatusMessage(null);
    try {
      await signOut(auth);
      setEditingId(null);
      setDraft(EMPTY_DRAFT);
    } catch {
      setStatusMessage({ type: 'error', text: 'Gagal keluar dari akun Google.' });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStartEdit = (item: PortfolioItem) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setDraft({
      title: item.title,
      category: item.category,
      subtitle: item.subtitle,
      description: item.description,
      image: item.image,
      projectUrl: item.projectUrl ?? '',
      featured: Boolean(item.featured),
      sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : 10,
    });
  };

  const handleResetForm = () => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setDraft({
      ...EMPTY_DRAFT,
      sortOrder: (cloudItems.length + 1) * 10,
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !isAdmin) return;

    const validationError = validatePortfolioDraft(draft);
    if (validationError) {
      setStatusMessage({ type: 'error', text: validationError });
      return;
    }

    setSubmitting(true);
    setStatusMessage(null);
    try {
      if (editingId) {
        await updatePortfolioItem(editingId, draft);
        setStatusMessage({ type: 'success', text: 'Perubahan karya berhasil disimpan.' });
      } else {
        await createPortfolioItem(draft, user.uid);
        setStatusMessage({ type: 'success', text: 'Karya baru berhasil ditambahkan ke galeri.' });
      }
      await onRefreshItems();
      setEditingId(null);
      setDraft({
        ...EMPTY_DRAFT,
        sortOrder: (cloudItems.length + 2) * 10,
      });
    } catch (error) {
      const quota = isQuotaExceededError(error);
      setStatusMessage({
        type: 'error',
        text: quota
          ? 'Kuota harian database tercapai. Kuota akan reset besok (tengah malam waktu Pasifik).'
          : 'Gagal menyimpan karya. Pastikan seluruh data sudah benar dan akun Anda memiliki akses admin.',
        isQuota: quota,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!isAdmin) return;
    setSubmitting(true);
    setStatusMessage(null);
    try {
      await deletePortfolioItem(itemId);
      if (editingId === itemId) {
        setEditingId(null);
        setDraft(EMPTY_DRAFT);
      }
      setConfirmDeleteId(null);
      await onRefreshItems();
      setStatusMessage({ type: 'success', text: 'Karya berhasil dihapus dari galeri.' });
    } catch (error) {
      const quota = isQuotaExceededError(error);
      setStatusMessage({
        type: 'error',
        text: quota
          ? 'Kuota harian database tercapai. Kuota akan reset besok.'
          : 'Gagal menghapus karya.',
        isQuota: quota,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSeedDefaults = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    setStatusMessage(null);
    try {
      await seedDefaultPortfolio(user.uid);
      await onRefreshItems();
      setStatusMessage({
        type: 'success',
        text: '6 karya awal berhasil diimpor ke database dan siap Anda kelola.',
      });
    } catch (error) {
      const quota = isQuotaExceededError(error);
      setStatusMessage({
        type: 'error',
        text: quota
          ? 'Kuota harian database tercapai. Kuota akan reset besok.'
          : 'Gagal mengimpor karya awal.',
        isQuota: quota,
      });
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-[80] flex items-stretch justify-end bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-slate-50 h-full flex flex-col shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-5 sm:px-7 h-16 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="admin-panel-title"
              className="text-lg font-bold text-slate-900 truncate"
            >
              Panel Admin Galeri
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel admin"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {!authReady ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-500 gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-brand-600" aria-hidden="true" />
              <p className="text-sm">Memeriksa sesi admin...</p>
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto my-12 bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 mb-5">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Masuk sebagai Admin
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Gunakan akun Google admin (<span className="font-medium text-slate-800">{BOOTSTRAPPED_ADMIN_EMAIL}</span>) untuk menambah, mengubah, dan menghapus karya di galeri Editin Mas.
              </p>

              {statusMessage && (
                <p role="alert" className="text-sm font-medium text-red-600 mb-4">
                  {statusMessage.text}
                </p>
              )}

              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                {authBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Masuk dengan Google</span>
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto my-12 bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Akun tidak memiliki akses admin
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Anda masuk sebagai <span className="font-semibold text-slate-900">{user.email}</span>. Hanya akun admin terdaftar yang dapat mengelola galeri karya.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Ganti Akun Google</span>
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {statusMessage && (
                <div
                  role={statusMessage.type === 'error' ? 'alert' : 'status'}
                  className={`px-4 py-3 rounded-xl border text-sm font-medium flex flex-col gap-1.5 ${
                    statusMessage.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  <span>{statusMessage.text}</span>
                  {statusMessage.isQuota && (
                    <a
                      href={FIREBASE_CONSOLE_DATA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline font-semibold text-xs"
                    >
                      <span>Buka Console Database</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              {/* Form Tambah / Edit Karya */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {editingId ? 'Edit Karya' : 'Tambah Karya Baru'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Masuk sebagai {user.email}
                    </p>
                  </div>
                  {editingId && (
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Buat Karya Baru</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-title"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Judul karya
                    </label>
                    <input
                      id="admin-title"
                      type="text"
                      maxLength={PORTFOLIO_RULES.titleMax}
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      placeholder="Contoh: Aftermovie Dies Natalis"
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-category"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Kategori
                    </label>
                    <select
                      id="admin-category"
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          category: e.target.value as Exclude<PortfolioCategory, 'Semua'>,
                        })
                      }
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      {PORTFOLIO_RULES.allowedCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-subtitle"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Subjudul / Fokus
                    </label>
                    <input
                      id="admin-subtitle"
                      type="text"
                      maxLength={PORTFOLIO_RULES.subtitleMax}
                      value={draft.subtitle}
                      onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                      placeholder="Contoh: Color Grading & Transisi"
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-order"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Urutan tampil (angka kecil tampil duluan)
                    </label>
                    <input
                      id="admin-order"
                      type="number"
                      min={PORTFOLIO_RULES.sortOrderMin}
                      max={PORTFOLIO_RULES.sortOrderMax}
                      value={draft.sortOrder}
                      onChange={(e) =>
                        setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })
                      }
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-image"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    URL Gambar (mendukung link Google Drive publik atau `/img/...`)
                  </label>
                  <input
                    id="admin-image"
                    type="text"
                    maxLength={PORTFOLIO_RULES.imageMax}
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    placeholder="https://drive.google.com/file/d/... atau /img/KO.png"
                    className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {LOCAL_ASSET_PRESETS.map((preset) => (
                      <button
                        key={preset.path}
                        type="button"
                        onClick={() => setDraft({ ...draft, image: preset.path })}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  {previewUrl && (
                    <div className="mt-3 flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <ResilientImage
                        src={previewUrl}
                        alt="Pratinjau gambar karya"
                        fallbackLabel="Gagal memuat"
                        className="h-16 w-24 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 text-xs text-slate-500">
                        <p className="font-medium text-slate-700 mb-0.5">Pratinjau gambar</p>
                        <p className="truncate">{previewUrl}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-project-url"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Tautan Video / Postingan / Deck (opsional)
                  </label>
                  <input
                    id="admin-project-url"
                    type="url"
                    maxLength={PORTFOLIO_RULES.projectUrlMax}
                    value={draft.projectUrl}
                    onChange={(e) => setDraft({ ...draft, projectUrl: e.target.value })}
                    placeholder="https://www.instagram.com/reel/... atau link YouTube / GDrive"
                    className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="admin-description"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Deskripsi singkat
                    </label>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {draft.description.length}/{PORTFOLIO_RULES.descriptionMax}
                    </span>
                  </div>
                  <textarea
                    id="admin-description"
                    rows={3}
                    maxLength={PORTFOLIO_RULES.descriptionMax}
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    placeholder="Jelaskan jenis editing, nuansa warna, atau hasil akhir yang dikerjakan..."
                    className="w-full p-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>Jadikan karya utama (tampil lebar 2 kolom di galeri)</span>
                </label>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan ke Galeri'}</span>
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>
              </form>

              {/* Daftar Karya Tersimpan */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Karya Tersimpan di Database ({cloudItems.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Perubahan langsung tampil di halaman utama Editin Mas.
                    </p>
                  </div>
                  {cloudItems.length === 0 && !loadingItems && (
                    <button
                      type="button"
                      onClick={handleSeedDefaults}
                      disabled={seeding}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold hover:bg-brand-100 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {seeding ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Database className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Impor 6 Karya Awal</span>
                    </button>
                  )}
                </div>

                {loadingItems ? (
                  <div className="p-8 flex items-center justify-center text-sm text-slate-500 gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-brand-600" aria-hidden="true" />
                    <span>Memuat daftar karya...</span>
                  </div>
                ) : cloudItems.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Belum ada karya di database. Saat ini pengunjung melihat 6 karya bawaan. Tambahkan karya baru di formulir atas atau klik &ldquo;Impor 6 Karya Awal&rdquo;.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {cloudItems.map((item) => {
                      const isConfirming = confirmDeleteId === item.id;
                      return (
                        <li
                          key={item.id}
                          className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <ResilientImage
                              src={item.image}
                              alt={item.alt}
                              fallbackLabel={item.title}
                              className="h-14 w-20 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-brand-600 truncate">
                                {item.category}
                                <span className="mx-1.5 text-slate-300" aria-hidden="true">
                                  ·
                                </span>
                                Urutan {item.sortOrder ?? 10}
                                {item.featured && (
                                  <>
                                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="text-amber-600 font-semibold">Utama</span>
                                  </>
                                )}
                              </p>
                              <h4 className="text-sm font-bold text-slate-900 truncate">
                                {item.title}
                              </h4>
                              <p className="text-xs text-slate-500 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  disabled={submitting}
                                  onClick={() => handleDelete(item.id)}
                                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer disabled:opacity-50"
                                >
                                  Ya, Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-medium hover:bg-white cursor-pointer"
                                >
                                  Batal
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(item)}
                                  aria-label={`Edit ${item.title}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-white hover:border-brand-300 hover:text-brand-700 cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`Hapus ${item.title}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-200 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Hapus</span>
                                </button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
