import { useEffect, useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import { API_BASE } from '../data/siteData';

const imageTypes = ['image/png', 'image/jpeg', 'image/webp'];

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

export default function AdminSettings({ profile, token, onSaved, onUnauthorized }) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const emailChanged = email.trim().toLowerCase() !== profile.email;

  useEffect(() => {
    const url = selectedFile ? URL.createObjectURL(selectedFile) : '';
    setPreviewUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  const preview = removeImage ? '' : (selectedFile && previewUrl) || profile.image;

  function selectImage(event) {
    const file = event.target.files[0];
    setProfileSaved(false);
    if (file && (!imageTypes.includes(file.type) || file.size > 2 * 1024 * 1024)) {
      event.target.value = '';
      setSelectedFile(null);
      setProfileError('Choose a PNG, JPEG or WebP image up to 2 MB.');
      return;
    }
    setProfileError('');
    setSelectedFile(file || null);
    if (file) setRemoveImage(false);
  }

  async function updateAccount(payload) {
    const res = await fetch(`${API_BASE}/admin/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    if (res.status === 401) {
      onUnauthorized();
      return null;
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not save settings.');
    return data;
  }

  async function saveProfile(event) {
    event.preventDefault();
    const imageInput = event.currentTarget.elements.profileImage;
    setProfileError('');
    setProfileSaved(false);
    setSaving(true);
    try {
      const image = selectedFile ? await readImage(selectedFile) : removeImage ? '' : undefined;
      const data = await updateAccount({ name, email, image, currentPassword: emailChanged ? emailPassword : undefined });
      if (!data) return;
      onSaved(data);
      setName(data.name);
      setEmail(data.email);
      setEmailPassword('');
      setRemoveImage(false);
      setSelectedFile(null);
      imageInput.value = '';
      setProfileSaved(true);
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      const data = await updateAccount({ currentPassword, newPassword });
      if (!data) return;
      onSaved(data);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setEmailPassword('');
      setPasswordSaved(true);
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const formStyle = { background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '20px', width: '100%', boxSizing: 'border-box' };

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <form onSubmit={saveProfile} style={formStyle}>
        <h2 style={{ marginBottom: '16px' }}>Admin profile</h2>
        <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <div className="form-group">
            <label htmlFor="profile-name">Admin name</label>
            <input id="profile-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
          </div>
          <div className="form-group">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} />
          </div>
          <div className="form-group">
            <label htmlFor="profile-image">Profile image</label>
            <div style={{ width: '128px', height: '128px', overflow: 'hidden', borderRadius: '50%', background: '#FDF8EE', color: '#A50F15', display: 'grid', placeItems: 'center', marginBottom: '12px' }}>
              {preview ? <img src={preview} alt="Profile photo preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <UserRound size={44} aria-hidden="true" />}
            </div>
            <input id="profile-image" name="profileImage" type="file" accept={imageTypes.join(',')} onChange={selectImage} aria-describedby="profile-image-help" />
            <small id="profile-image-help">PNG, JPEG or WebP, up to 2 MB.</small>
            {profile.image && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                <input type="checkbox" checked={removeImage} style={{ width: 'auto' }} onChange={(event) => {
                  setRemoveImage(event.target.checked);
                  if (event.target.checked) {
                    event.target.form.elements.profileImage.value = '';
                    setSelectedFile(null);
                  }
                }} />
                Remove current image
              </label>
            )}
          </div>
          {emailChanged && <div className="form-group">
            <label htmlFor="profile-email-password">Current password to change email</label>
            <input id="profile-email-password" type="password" autoComplete="current-password" value={emailPassword} onChange={(event) => setEmailPassword(event.target.value)} maxLength={128} required />
          </div>}
          {profileError && <p role="alert" style={{ color: '#A50F15', marginBottom: '12px' }}>{profileError}</p>}
          {profileSaved && <p role="status" style={{ color: '#1E5F20', marginBottom: '12px' }}>Profile saved.</p>}
          <button type="submit" className="btn-maroon"><Save size={16} /> Save profile</button>
        </fieldset>
      </form>
      <form onSubmit={savePassword} style={formStyle}>
        <h2 style={{ marginBottom: '16px' }}>Change password</h2>
        <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <div className="form-group">
            <label htmlFor="profile-current-password">Current password</label>
            <input id="profile-current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} maxLength={128} required />
          </div>
          <div className="form-group">
            <label htmlFor="profile-new-password">New password</label>
            <input id="profile-new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={128} required />
          </div>
          <div className="form-group">
            <label htmlFor="profile-confirm-password">Confirm new password</label>
            <input id="profile-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required maxLength={128} />
          </div>
          {passwordError && <p role="alert" style={{ color: '#A50F15', marginBottom: '12px' }}>{passwordError}</p>}
          {passwordSaved && <p role="status" style={{ color: '#1E5F20', marginBottom: '12px' }}>Password updated.</p>}
          <button type="submit" className="btn-maroon"><Save size={16} /> Update password</button>
        </fieldset>
      </form>
    </div>
  );
}
