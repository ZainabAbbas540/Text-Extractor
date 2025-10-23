// --- START OF FILE frontend/src/components/Settings.tsx ---

import React, { useState } from 'react';
import { 
  Save,
  Trash2,
  Eye,
  EyeOff,
  User,
  Shield,
  Loader
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from './ui/Toaster';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/users';

export const Settings: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  
  // --- THIS IS THE FIX ---
  // We add a guard clause here. If the user object from the AuthContext is not yet loaded,
  // we display a loading spinner instead of trying to render the rest of the component.
  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  // The rest of the component's code will now only run when `user` is guaranteed to exist.
  const [profile, setProfile] = useState({
    name: user.name || '',
    email: user.email || '',
  });

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
  });

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingPassword, setIsLoadingPassword] = useState(false);
  const [isLoadingDelete, setIsLoadingDelete] = useState(false);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword({ ...password, [e.target.name]: e.target.value });
  };

  const togglePasswordVisibility = (field: 'current' | 'new') => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const getAuthHeader = () => {
      const token = localStorage.getItem('token');
      return { headers: { 'x-auth-token': token } };
  };

  const handleProfileSave = async () => {
    if (!profile.name || !profile.email) {
      return toast.error("Name and email cannot be empty.");
    }
    setIsLoadingProfile(true);
    try {
      const response = await axios.put(`${API_URL}/profile`, profile, getAuthHeader());
      updateUser(response.data); // Update global user state
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Failed to update profile.";
      toast.error(errorMsg);
    } finally {
      setIsLoadingProfile(false);
    }
  };
  
  const handlePasswordSave = async () => {
    if (password.newPassword !== password.confirmPassword) {
      return toast.error("New passwords do not match.");
    }
    if (password.newPassword.length < 6) {
        return toast.error("New password must be at least 6 characters.");
    }
    setIsLoadingPassword(true);
    try {
      const response = await axios.put(`${API_URL}/change-password`, {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      }, getAuthHeader());
      
      toast.success(response.data.msg);
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' }); // Clear fields
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Failed to change password.";
      toast.error(errorMsg);
    } finally {
      setIsLoadingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you absolutely sure you want to delete your account? This action is irreversible and will remove all your data.')) {
        setIsLoadingDelete(true);
        try {
            const response = await axios.delete(`${API_URL}/delete-account`, getAuthHeader());
            toast.success(response.data.msg);
            logout();
        } catch (error: any) {
            const errorMsg = error.response?.data?.msg || "Failed to delete account.";
            toast.error(errorMsg);
        } finally {
            setIsLoadingDelete(false);
        }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
      <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
        Manage your account preferences
      </p>

      <div className="space-y-8">
        {/* Profile Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
            <User className="mr-2" size={20} /> Profile Settings
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
              <input type="text" name="name" value={profile.name} onChange={handleProfileChange} className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
              <input type="email" name="email" value={profile.email} onChange={handleProfileChange} className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700" />
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button onClick={handleProfileSave} disabled={isLoadingProfile} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:bg-gray-400">
              {isLoadingProfile ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
              <span>Save Profile</span>
            </button>
          </div>
        </div>

        {/* Password Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                <Shield className="mr-2" size={20} /> Change Password
            </h2>
            <div className="space-y-4">
                <div className='relative'>
                    <input type={showPasswords.current ? 'text' : 'password'} name="currentPassword" value={password.currentPassword} onChange={handlePasswordChange} placeholder="Current Password" className="w-full p-3 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg" />
                    <button type="button" onClick={() => togglePasswordVisibility('current')} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>
                <div className='relative'>
                    <input type={showPasswords.new ? 'text' : 'password'} name="newPassword" value={password.newPassword} onChange={handlePasswordChange} placeholder="New Password" className="w-full p-3 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg" />
                    <button type="button" onClick={() => togglePasswordVisibility('new')} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>
                <input type="password" name="confirmPassword" value={password.confirmPassword} onChange={handlePasswordChange} placeholder="Confirm New Password" className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg" />
            </div>
             <div className="flex justify-end mt-6">
                <button onClick={handlePasswordSave} disabled={isLoadingPassword} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:bg-gray-400">
                  {isLoadingPassword ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
                  <span>Change Password</span>
                </button>
            </div>
        </div>

        {/* Delete Account */}
        <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-6 border border-red-200 dark:border-red-700">
            <h2 className="text-xl font-semibold text-red-800 dark:text-red-300 mb-4">Delete Account</h2>
            <p className="text-red-700 dark:text-red-400 mb-4">
                Once you delete your account, there is no going back. All of your data, including your extraction history, will be permanently removed.
            </p>
            <button onClick={handleDeleteAccount} disabled={isLoadingDelete} className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:bg-gray-400">
                {isLoadingDelete ? <Loader size={18} className="animate-spin" /> : <Trash2 size={18} />}
                <span>Delete My Account</span>
            </button>
        </div>
      </div>
    </div>
  );
};