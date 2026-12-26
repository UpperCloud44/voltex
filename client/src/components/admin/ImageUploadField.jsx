import { useState } from 'react';
import { adminApi } from '../../services/adminApi.js';
import { ApiError } from '../../services/apiClient.js';

// Uploads an image through the admin API and stores the returned path in the form value.
export default function ImageUploadField({ token, value, onChange, error }) {
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setUploadError(null);
    try {
      const res = await adminApi.upload(token, file);
      onChange(res.data.url);
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Загрузка не удалась. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {value ? (
        <img src={value} alt="Current image preview" className="aspect-[16/9] w-full rounded-xl border border-white/10 object-cover" />
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center rounded-xl border border-dashed border-white/20 text-sm text-text-muted">
          Изображение не выбрано
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex h-10 cursor-pointer items-center rounded-full border border-accent/60 px-5 text-[13px] text-accent hover:bg-accent/10">
          {busy ? 'Загрузка…' : value ? 'Заменить фото' : 'Загрузить фото'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleFile} disabled={busy} />
        </label>
        {value && (
          <button type="button" onClick={() => onChange('')} className="text-sm text-text-muted hover:text-accent">
            Удалить
          </button>
        )}
      </div>
      <p className="text-xs text-text-muted">JPEG, PNG или WebP, до 5 МБ.</p>
      {(uploadError || error) && (
        <p role="alert" className="text-xs text-red-400">
          {uploadError || error}
        </p>
      )}
    </div>
  );
}
