import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Award, Crown, LogOut, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await userAPI.updateMe(formData);
      setSuccess('Profile updated successfully!');
      setEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Please log in</h1>
          <a href="/login" className="btn-primary inline-block">
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-dark-green mb-8">My Profile</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800">{success}</p>
            </div>
          )}

          <div className="grid gap-6">
            {/* Profile Info Card */}
            <div className="card">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Personal Information</h2>
                  {!editing && (
                    <button
                      onClick={() => setEditing(true)}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-2" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        disabled={!editing}
                        className={`input-field ${!editing ? 'bg-gray-50' : ''}`}
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Mail className="w-4 h-4 inline mr-2" />
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={!editing}
                        className={`input-field ${!editing ? 'bg-gray-50' : ''}`}
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="w-4 h-4 inline mr-2" />
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={!editing}
                        className={`input-field ${!editing ? 'bg-gray-50' : ''}`}
                      />
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-2" />
                        Default Address
                      </label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        disabled={!editing}
                        rows={3}
                        className={`input-field resize-none ${!editing ? 'bg-gray-50' : ''}`}
                      />
                    </div>
                  </div>

                  {editing && (
                    <div className="flex gap-3 mt-6">
                      <button
                        type="submit"
                        disabled={loading}
                        className={`btn-primary flex items-center gap-2 ${
                          loading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <Save className="w-5 h-5" />
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(false);
                          setFormData({
                            full_name: user.full_name || '',
                            email: user.email || '',
                            phone: user.phone || '',
                            address: user.address || '',
                          });
                        }}
                        className="btn-outline"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Loyalty & Membership Card */}
            <div className="card">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Rewards & Membership</h2>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Loyalty Points */}
                  <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg p-6">
                    <Award className="w-8 h-8 text-primary-600 mb-3" />
                    <div className="text-sm text-gray-600 mb-1">Loyalty Points</div>
                    <div className="text-3xl font-bold text-primary-600">
                      {user.loyalty_points || 0}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      Earn points with every order!
                    </div>
                  </div>

                  {/* Premium Status */}
                  <div className={`rounded-lg p-6 ${
                    user.is_premium
                      ? 'bg-gradient-to-br from-yellow-50 to-yellow-100'
                      : 'bg-gradient-to-br from-gray-50 to-gray-100'
                  }`}>
                    <Crown className={`w-8 h-8 mb-3 ${
                      user.is_premium ? 'text-yellow-600' : 'text-gray-400'
                    }`} />
                    <div className="text-sm text-gray-600 mb-1">Membership Status</div>
                    <div className={`text-2xl font-bold ${
                      user.is_premium ? 'text-yellow-600' : 'text-gray-600'
                    }`}>
                      {user.is_premium ? 'Premium Member' : 'Standard'}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      {user.is_premium
                        ? 'Enjoy exclusive benefits!'
                        : 'Upgrade to unlock premium features'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="card">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Actions</h2>

                <div className="space-y-3">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-medium transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
