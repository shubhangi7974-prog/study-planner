import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { LuUser, LuLock, LuBuilding2, LuTarget } from 'react-icons/lu';
import DashboardLayout from '../components/DashboardLayout';
import Spinner from '../components/Spinner';
import { userAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { SUBJECT_COLORS } from '../utils/format';

const Profile = () => {
  const { user, updateUserInContext } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    institution: user?.institution || '',
    studyGoalHoursPerWeek: user?.studyGoalHoursPerWeek || 10,
    avatarColor: user?.avatarColor || '#6366f1',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const validateProfile = () => {
    const errs = {};
    if (!profileForm.name.trim()) errs.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(profileForm.email)) errs.email = 'Enter a valid email';
    if (profileForm.studyGoalHoursPerWeek < 0) errs.studyGoalHoursPerWeek = 'Must be 0 or more';
    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;
    setSavingProfile(true);
    try {
      const res = await userAPI.updateProfile(profileForm);
      updateUserInContext(res.data.data);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const validatePassword = () => {
    const errs = {};
    if (!passwordForm.currentPassword) errs.currentPassword = 'Current password is required';
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6)
      errs.newPassword = 'New password must be at least 6 characters';
    if (passwordForm.newPassword !== passwordForm.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';
    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;
    setSavingPassword(true);
    try {
      await userAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = profileForm.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <DashboardLayout title="Profile">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile summary card */}
        <div className="card flex flex-col items-center p-6 lg:col-span-1">
          <div
            className="mb-4 flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-white shadow-md"
            style={{ backgroundColor: profileForm.avatarColor }}
          >
            {initials}
          </div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{user?.name}</h3>
          <p className="text-sm text-slate-400">{user?.email}</p>

          <div className="mt-5 w-full">
            <p className="mb-2 text-xs font-medium uppercase text-slate-400">Avatar Color</p>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setProfileForm({ ...profileForm, avatarColor: color })}
                  className={`h-7 w-7 rounded-full transition-transform ${
                    profileForm.avatarColor === color ? 'scale-110 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          {/* Update Profile */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Update Profile</h3>
            <form onSubmit={handleProfileSubmit}>
              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full Name</label>
                  <div className="relative">
                    <LuUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                    <input
                      type="text"
                      className="input pl-9"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    />
                  </div>
                  {profileErrors.name && <p className="form-error">{profileErrors.name}</p>}
                </div>
                <div>
                  <label className="label">Email Address</label>
                  <input
                    type="email"
                    className="input"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                  {profileErrors.email && <p className="form-error">{profileErrors.email}</p>}
                </div>
              </div>

              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Institution</label>
                  <div className="relative">
                    <LuBuilding2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                    <input
                      type="text"
                      className="input pl-9"
                      placeholder="e.g. Springfield University"
                      value={profileForm.institution}
                      onChange={(e) => setProfileForm({ ...profileForm, institution: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Weekly Study Goal (hours)</label>
                  <div className="relative">
                    <LuTarget className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                    <input
                      type="number"
                      min="0"
                      className="input pl-9"
                      value={profileForm.studyGoalHoursPerWeek}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, studyGoalHoursPerWeek: Number(e.target.value) })
                      }
                    />
                  </div>
                  {profileErrors.studyGoalHoursPerWeek && (
                    <p className="form-error">{profileErrors.studyGoalHoursPerWeek}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={savingProfile} className="btn-primary">
                  {savingProfile ? <Spinner /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Change Password</h3>
            <form onSubmit={handlePasswordSubmit}>
              <div className="mb-4">
                <label className="label">Current Password</label>
                <div className="relative">
                  <LuLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                  <input
                    type="password"
                    className="input pl-9"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  />
                </div>
                {passwordErrors.currentPassword && <p className="form-error">{passwordErrors.currentPassword}</p>}
              </div>

              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">New Password</label>
                  <input
                    type="password"
                    className="input"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  />
                  {passwordErrors.newPassword && <p className="form-error">{passwordErrors.newPassword}</p>}
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input
                    type="password"
                    className="input"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  />
                  {passwordErrors.confirmPassword && <p className="form-error">{passwordErrors.confirmPassword}</p>}
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={savingPassword} className="btn-primary">
                  {savingPassword ? <Spinner /> : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
