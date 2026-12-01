import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import { useAuth } from '../context/useAuth';
import { MONTHS } from '../utils/format';
import { compressImage } from '../utils/image';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import MiniStat from '../components/MiniStat';

// '2026-11-12 09:30:00' -> 'November 2026'
const memberSince = (value) => {
  if (!value) return '';
  const year = String(value).slice(0, 4);
  const month = Number(String(value).slice(5, 7));
  return `${MONTHS[month - 1]} ${year}`;
};

const ErrorBox = ({ errors }) =>
  errors.length > 0 && (
    <div className="error-box">
      {errors.map((e) => (
        <div key={e}>{e}</div>
      ))}
    </div>
  );

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [name, setName] = useState(user?.name || '');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [deletePw, setDeletePw] = useState('');
  const [profileErrors, setProfileErrors] = useState([]);
  const [pwErrors, setPwErrors] = useState([]);
  const [deleteErrors, setDeleteErrors] = useState([]);
  const [photoErrors, setPhotoErrors] = useState([]);

  // READ: account details + counts
  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get('/auth/me'), api.get('/auth/stats')])
      .then(([me, st]) => {
        if (cancelled) return;
        setProfile(me.data.user);
        setName(me.data.user.name);
        updateUser({ avatar: me.data.user.avatar }); // keep the top bar photo in sync
        setStats(st.data);
      })
      .catch((err) => {
        if (!cancelled) setProfileErrors(getErrors(err));
      });
    return () => {
      cancelled = true;
    };
  }, [updateUser]);

  const shown = profile || user;

  // UPDATE: profile photo (shrunk in the browser, then saved in the users table)
  const choosePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return setPhotoErrors(['Choose a JPG, PNG or WebP image']);
    }
    if (file.size > 8 * 1024 * 1024) {
      return setPhotoErrors(['Image must be smaller than 8 MB']);
    }

    setPhotoErrors([]);
    try {
      const dataUrl = await compressImage(file);
      await api.put('/auth/avatar', { avatar: dataUrl });
      updateUser({ avatar: dataUrl });
      setProfile((p) => (p ? { ...p, avatar: dataUrl } : p));
    } catch (err) {
      setPhotoErrors(err.response ? getErrors(err) : [err.message || 'Could not upload the photo']);
    }
  };

  // DELETE: profile photo
  const removePhoto = async () => {
    setPhotoErrors([]);
    try {
      await api.delete('/auth/avatar');
      updateUser({ avatar: null });
      setProfile((p) => (p ? { ...p, avatar: null } : p));
    } catch (err) {
      setPhotoErrors(getErrors(err));
    }
  };

  // UPDATE: name
  const saveProfile = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) return setProfileErrors(['Name must be at least 2 characters']);

    setProfileErrors([]);
    try {
      const res = await api.put('/auth/profile', { name: trimmed });
      updateUser({ name: res.data.user.name });
      setProfile({ ...profile, name: res.data.user.name });
      setName(res.data.user.name);
    } catch (err) {
      setProfileErrors(getErrors(err));
    }
  };

  // UPDATE: password
  const changePassword = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!pw.current) problems.push('Enter your current password');
    if (pw.next.length < 8) problems.push('New password must be at least 8 characters');
    if (pw.next !== pw.confirm) problems.push('New passwords do not match');
    if (pw.next && pw.next === pw.current) problems.push('New password must be different');
    if (problems.length) return setPwErrors(problems);

    setPwErrors([]);
    try {
      const res = await api.put('/auth/password', { currentPassword: pw.current, newPassword: pw.next });
      localStorage.setItem('token', res.data.token); // other devices are signed out, this one stays
      setPw({ current: '', next: '', confirm: '' });
    } catch (err) {
      setPwErrors(getErrors(err));
    }
  };

  // DELETE: whole account (cascade removes all its data)
  const deleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePw) return setDeleteErrors(['Enter your password to confirm']);
    if (!window.confirm('This permanently deletes your account and ALL your data. Continue?')) return;

    setDeleteErrors([]);
    try {
      await api.delete('/auth/me', { data: { password: deletePw } });
      logout(); // clears the session, the app returns to the login page
    } catch (err) {
      setDeleteErrors(getErrors(err));
    }
  };

  return (
    <div className="stagger">
      <div className="card profile-card">
        <div className="profile-cover" />
        <div className="profile-body">
          <Avatar user={shown} />
          <div className="profile-info">
            <h2>{shown?.name}</h2>
            <p className="profile-line">
              <Icon name="mail" /> {shown?.email}
            </p>
            {shown?.created_at && (
              <p className="profile-line">
                <Icon name="calendar" /> Member since {memberSince(shown.created_at)}
              </p>
            )}

            <ErrorBox errors={photoErrors} />
            <div className="photo-actions">
              <label className="btn btn-small file-btn">
                <Icon name="camera" />
                {shown?.avatar ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} hidden />
              </label>
              {shown?.avatar && (
                <button type="button" className="btn btn-small btn-danger" onClick={removePhoto}>
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mini-stats three">
        <MiniStat icon="list" label="Transactions" value={stats ? stats.transactions : '...'} />
        <MiniStat icon="categories" label="Categories" value={stats ? stats.categories : '...'} />
        <MiniStat icon="budgets" label="Budgets" value={stats ? stats.budgets : '...'} />
      </div>

      <div className="grid grid-2">
        <form className="card" onSubmit={saveProfile} noValidate>
          <div className="card-head">
            <span className="head-icon">
              <Icon name="user" />
            </span>
            <h3>Edit profile</h3>
          </div>
          <ErrorBox errors={profileErrors} />
          <label className="field">
            <span>Full name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
          </label>
          <label className="field">
            <span>Email</span>
            <input value={shown?.email || ''} disabled />
          </label>
          <button className="btn btn-small">Save changes</button>
        </form>

        <form className="card" onSubmit={changePassword} noValidate>
          <div className="card-head">
            <span className="head-icon">
              <Icon name="lock" />
            </span>
            <h3>Change password</h3>
          </div>
          <ErrorBox errors={pwErrors} />
          <label className="field">
            <span>Current password</span>
            <input
              type="password"
              value={pw.current}
              onChange={(e) => setPw({ ...pw, current: e.target.value })}
              autoComplete="current-password"
            />
          </label>
          <label className="field">
            <span>New password</span>
            <input
              type="password"
              value={pw.next}
              onChange={(e) => setPw({ ...pw, next: e.target.value })}
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
          </label>
          <label className="field">
            <span>Confirm new password</span>
            <input
              type="password"
              value={pw.confirm}
              onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
              autoComplete="new-password"
            />
          </label>
          <button className="btn btn-small">Update password</button>
        </form>
      </div>

      <form className="card danger-card" onSubmit={deleteAccount} noValidate>
        <div className="card-head">
          <span className="head-icon danger">
            <Icon name="shield" />
          </span>
          <h3>Delete account</h3>
        </div>
        <p className="muted">
          This removes your account together with all your categories, transactions and budgets. It cannot be undone.
        </p>
        <ErrorBox errors={deleteErrors} />
        <div className="form-row" style={{ marginBottom: 0 }}>
          <input
            type="password"
            value={deletePw}
            onChange={(e) => setDeletePw(e.target.value)}
            placeholder="Enter your password to confirm"
            autoComplete="current-password"
          />
          <button className="btn btn-small btn-danger">Delete my account</button>
        </div>
      </form>
    </div>
  );
}