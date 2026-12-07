import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

export default function AddBannerForm({ onSave, onCancel }) {
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const url = file ? URL.createObjectURL(file) : '';
    setFilePreview(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  function selectFile(event) {
    const selected = event.target.files[0];
    if (selected && (!imageTypes.includes(selected.type) || selected.size > 2 * 1024 * 1024)) {
      event.target.value = '';
      setFile(null);
      setError('Choose a PNG, JPEG or WebP image up to 2 MB.');
      return;
    }
    setFile(selected || null);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (!file && !imageUrl.trim()) {
      setError('Upload an image or enter an image URL.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: fields.get('title'),
        highlight: fields.get('highlight'),
        subtitle: fields.get('subtitle'),
        image: file ? await readImage(file) : imageUrl.trim()
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const preview = file ? filePreview : imageUrl.trim();

  return (
    <form onSubmit={submit} style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '20px', marginBottom: '18px' }}>
      <h2 style={{ marginBottom: '16px' }}>New banner</h2>
      <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        {preview && <img src={preview} alt="New banner preview" style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '6px', marginBottom: '16px' }} />}
        <div className="form-group">
          <label htmlFor="new-banner-file">Upload image</label>
          <input id="new-banner-file" type="file" accept={imageTypes.join(',')} onChange={selectFile} />
          <small>PNG, JPEG or WebP, up to 2 MB. The uploaded image takes priority over the URL.</small>
        </div>
        <div className="form-group">
          <label htmlFor="new-banner-url">Image URL</label>
          <input id="new-banner-url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} maxLength={2048} placeholder="https://… or /images/…" />
        </div>
        <div className="form-group">
          <label htmlFor="new-banner-title">Title (Maroon)</label>
          <input id="new-banner-title" name="title" maxLength={200} required autoFocus />
        </div>
        <div className="form-group">
          <label htmlFor="new-banner-highlight">Highlight (Green)</label>
          <input id="new-banner-highlight" name="highlight" maxLength={200} />
        </div>
        <div className="form-group">
          <label htmlFor="new-banner-subtitle">Subtitle</label>
          <input id="new-banner-subtitle" name="subtitle" maxLength={500} />
        </div>
        {error && <p role="alert" style={{ color: '#A50F15', marginBottom: '12px' }}>{error}</p>}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button type="submit" className="btn-maroon"><Plus size={16} /> {saving ? 'Adding…' : 'Save new banner'}</button>
          <button type="button" onClick={onCancel} style={{ border: '1px solid #EBD9BE', borderRadius: '6px', background: '#fff', padding: '8px 14px', cursor: 'pointer' }}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
