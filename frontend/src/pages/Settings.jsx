import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import { useAuth } from '../context/useAuth';
import { MONTHS } from '../utils/format';
import { compressImage } from '../utils/image';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import PasswordInput from '../components/PasswordInput';
import Confirm from '../components/Confirm';
import ErrorBox from '../components/Errors';

// '2026-11-12 09:30:00' -> 'November 2026'
const memberSince = (value) => {
  if (!value) return '';
  const year = String(value).slice(0, 4);
  const month = Number(String(value).slice(5, 7));
  return `${MONTHS[month - 1]} ${year}`;
};

export default function Settings() {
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
  const [confirming, setConfirming] = useState(false);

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
  const askDelete = (e) => {
    e.preventDefault();
    if (!deletePw) return setDeleteErrors(['Enter your password to confirm']);
    setDeleteErrors([]);
    setConfirming(true);
  };

  const deleteAccount = async () => {
    setConfirming(false);
    try {
      await api.delete('/auth/me', { data: { password: deletePw } });
      logout(); // clears the session, the app returns to the login page
    } catch (err) {
      setDeleteErrors(getErrors(err));
    }
  };

  const field = (key) => ({ value: pw[key], onChange: (e) => setPw({ ...pw, [key]: e.target.value }) });

  return (
    <>
      <PageHeader title="Settings" subtitle="Your details, password and data." />

      <section className="card profile">
        <Avatar user={shown} />
        <div>
          <h2>{shown?.name}</h2>
          <p className="muted">{shown?.email}</p>
          {shown?.created_at && <p className="muted">Member since {memberSince(shown.created_at)}</p>}
          {stats && (
            <p className="muted">
              {stats.transactions} transactions, {stats.categories} categories, {stats.budgets} budgets
            </p>
          )}
          <ErrorBox list={photoErrors} />
          <div className="photo-actions">
            <label className="btn btn-ghost">
              <Icon name="camera" />
              {shown?.avatar ? 'Change photo' : 'Upload photo'}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} className="sr-only" />
            </label>
            {shown?.avatar && (
              <button type="button" className="btn btn-ghost" onClick={removePhoto}>
                Remove photo
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid align-start">
        <form className="card span-6" onSubmit={saveProfile} noValidate>
          <div className="card-head">
            <h2>Profile</h2>
          </div>
          <ErrorBox list={profileErrors} />
          <label className="field">
            <span>Full name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" />
          </label>
          <label className="field">
            <span>Email</span>
            <input value={shown?.email || ''} disabled />
          </label>
          <button className="btn">Save changes</button>
        </form>

        <form className="card span-6" onSubmit={changePassword} noValidate>
          <div className="card-head">
            <h2>Password</h2>
          </div>
          <ErrorBox list={pwErrors} />
          <label className="field">
            <span>Current password</span>
            <PasswordInput {...field('current')} autoComplete="current-password" />
          </label>
          <label className="field">
            <span>New password</span>
            <PasswordInput {...field('next')} placeholder="At least 8 characters" autoComplete="new-password" />
          </label>
          <label className="field">
            <span>Confirm new password</span>
            <PasswordInput {...field('confirm')} autoComplete="new-password" />
          </label>
          <button className="btn">Update password</button>
        </form>
      </div>

      <form className="card danger-zone" onSubmit={askDelete} noValidate>
        <div>
          <h2>Delete account</h2>
          <p className="muted">Removes your account with all categories, transactions and budgets. This cannot be undone.</p>
        </div>
        <ErrorBox list={deleteErrors} />
        <div className="inline-form">
          <input type="password" value={deletePw} onChange={(e) => setDeletePw(e.target.value)} placeholder="Your password" aria-label="Password to confirm deletion" autoComplete="current-password" />
          <button className="btn btn-danger">Delete account</button>
        </div>
      </form>

      {confirming && (
        <Confirm title="Delete your account?" text="All of your data will be permanently removed." action="Delete account" onClose={() => setConfirming(false)} onConfirm={deleteAccount} />
      )}
    </>
  );
}
