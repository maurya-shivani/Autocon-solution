import { useEffect, useRef, useState } from 'react';
import { ImageOff, Link2, Loader2, Trash2, UploadCloud } from 'lucide-react';
import api, { errorMessage } from '../../lib/api';
import { resolveMediaUrl } from '../../config/images';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 4; // matches the server limit (Vercel accepts at most 4.5 MB per request)

// Uploaded images are "/uploads/…" (own server) or a Vercel Blob URL (when hosted on Vercel).
const isUploaded = (url) => Boolean(url) && (url.startsWith('/uploads/') || url.includes('.blob.vercel-storage.com/'));

/*
 * Two-tab image selector used in the admin forms.
 *   Upload: drag & drop or pick a .jpg/.png/.webp; uploads immediately to /api/uploads.
 *   Image URL: paste a link.
 * Either way `onChange(url)` receives the value to save ("/uploads/…" or "https://…"),
 * and the live preview shows exactly what the website will show.
 */
export default function ImagePicker({ label = 'Image', value, onChange, hint }) {
  const [tab, setTab] = useState(() => (value && !isUploaded(value) ? 'url' : 'upload'));
  const [localPreview, setLocalPreview] = useState('');
  const [progress, setProgress] = useState(null); // null = idle, 0-100 = uploading
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);
  const inputRef = useRef(null);

  // When the form loads a different record (Edit), pick the matching tab.
  useEffect(() => {
    if (value) setTab(isUploaded(value) ? 'upload' : 'url');
    setPreviewBroken(false);
  }, [value]);

  useEffect(() => () => localPreview && URL.revokeObjectURL(localPreview), [localPreview]);

  async function handleFile(file) {
    setError('');
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setError('Please choose a JPG, PNG or WebP image.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That image is over ${MAX_MB} MB. Please choose a smaller one.`);

    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
    setProgress(0);
    try {
      const body = new FormData();
      body.append('image', file);
      const { data } = await api.post('/uploads', body, {
        timeout: 60000,
        onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
      });
      onChange(data.url);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setProgress(null);
      setLocalPreview('');
    }
  }

  const shown = localPreview || resolveMediaUrl(value);
  const uploading = progress !== null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-medium tracking-wider text-slate-400 uppercase">{label}</span>
        <div className="inline-flex rounded-lg border border-white/10 bg-ink-950/60 p-0.5 text-xs" role="tablist">
          {[
            ['upload', 'Upload Image', UploadCloud],
            ['url', 'Image URL', Link2],
          ].map(([key, text, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
                tab === key ? 'bg-brand-500 font-semibold text-ink-950' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {text}
            </button>
          ))}
        </div>
      </div>

      {tab === 'upload' ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !uploading && inputRef.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (!uploading) handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm transition ${
            dragOver ? 'border-brand-400 bg-brand-500/10' : 'border-white/10 hover:border-brand-400/50 hover:bg-white/[0.02]'
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
              <span className="text-slate-300">Uploading… {progress}%</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-6 w-6 text-brand-400" />
              <span className="text-slate-300">
                <span className="font-semibold text-brand-300">Click to choose</span> or drag & drop
              </span>
              <span className="text-xs text-slate-500">JPG, PNG or WebP · max {MAX_MB} MB</span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(',')}
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = ''; // allow choosing the same file again
            }}
          />
        </div>
      ) : (
        <input
          className="input"
          type="text" // not "url": site paths such as /images/… are valid values too
          inputMode="url"
          placeholder="https://images.unsplash.com/… or /images/…"
          value={isUploaded(value) ? '' : value || ''}
          onChange={(e) => onChange(e.target.value.trim())}
        />
      )}

      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
      {hint && !error && <p className="mt-2 text-xs text-slate-500">{hint}</p>}

      {/* Live preview */}
      {shown && (
        <div className="relative mt-3 overflow-hidden rounded-xl border border-white/10 bg-ink-950">
          {previewBroken && !localPreview ? (
            <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 text-xs text-rose-300">
              <ImageOff className="h-6 w-6" /> This image could not be loaded. Check the link.
            </div>
          ) : (
            <img
              src={shown}
              alt="Preview"
              className={`aspect-[16/9] w-full object-cover ${uploading ? 'opacity-50' : ''}`}
              onError={() => setPreviewBroken(true)}
              onLoad={() => setPreviewBroken(false)}
            />
          )}
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-ink-950/80 px-2 py-1 text-xs text-slate-200 backdrop-blur-sm hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </div>
      )}
    </div>
  );
}
