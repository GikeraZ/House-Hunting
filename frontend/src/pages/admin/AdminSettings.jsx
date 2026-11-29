import { useState, useEffect } from 'react';
import { Loader2, Save, Eye, EyeOff, Bell, Shield, Globe, Mail, Phone, MessageCircle, MapPin, Facebook, Twitter, Instagram, Linkedin, Image, Building2, DollarSign } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import { authAPI, settingsAPI } from '../../services/api';

const AdminSettings = () => {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [message, setMessage] = useState(null);

  const tabs = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'contact', label: 'Contact', icon: Phone },
    { id: 'social', label: 'Social Media', icon: Globe },
    { id: 'appearance', label: 'Appearance', icon: Image },
    { id: 'currency', label: 'Currency', icon: DollarSign },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const fetchSettings = async () => {
    try {
      const response = await settingsAPI.getAll();
      const settingsObj = {};
      response.data.data.settings.forEach(setting => {
        let value = setting.value;
        switch (setting.type) {
          case 'number':
            value = parseFloat(value);
            break;
          case 'boolean':
            value = value === 'true';
            break;
          case 'json':
            try {
              value = JSON.parse(value);
            } catch {
              value = null;
            }
            break;
        }
        settingsObj[setting.key] = { value, type: setting.type, description: setting.description, isPublic: setting.isPublic };
      });
      setSettings(settingsObj);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const getValue = (key, defaultValue = '') => {
    return settings[key]?.value ?? defaultValue;
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: { ...prev[key], value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const settingsArray = Object.entries(settings).map(([key, setting]) => ({
        key,
        value: setting.value,
        type: setting.type,
        description: setting.description,
        isPublic: setting.isPublic,
      }));
      await settingsAPI.updateBulk({ settings: settingsArray });
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
    } catch (error) {
      console.error('Failed to save settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordErrors({});
    setPasswordSuccess(false);

    const errors = {};
    if (!passwordData.currentPassword) errors.currentPassword = 'Current password is required';
    if (!passwordData.newPassword) errors.newPassword = 'New password is required';
    else if (passwordData.newPassword.length < 6) errors.newPassword = 'Password must be at least 6 characters';
    if (passwordData.newPassword !== passwordData.confirmPassword) errors.confirmPassword = 'Passwords do not match';

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordSuccess(true);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Failed to change password:', error);
      setPasswordErrors({ form: error.response?.data?.message || 'Failed to change password' });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="p-6">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-4" />
              <div className="space-y-4">
                {[1, 2, 3].map(j => (
                  <div key={j} className="h-12 bg-gray-200 rounded" />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your website configuration</p>
        </div>
        <Button onClick={handleSave} variant="primary" loading={saving}>
          <Save className="w-4 h-4" />
          Save All Settings
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.type === 'success' ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-48 flex-shrink-0">
          <nav className="bg-white rounded-xl border border-gray-100 p-2" aria-label="Settings tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1">
          {activeTab === 'general' && (
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Input
                    label="Website Name"
                    name="site_name"
                    value={getValue('site_name', 'HouseHunting Kenya')}
                    onChange={(e) => handleChange('site_name', e.target.value)}
                    placeholder="HouseHunting Kenya"
                  />
                  <Input
                    label="Website Tagline"
                    name="site_tagline"
                    value={getValue('site_tagline', 'Find Your Perfect Home Today')}
                    onChange={(e) => handleChange('site_tagline', e.target.value)}
                    placeholder="Find Your Perfect Home Today"
                  />
                </div>
                <div>
                  <label className="label">Hero Background Image URL</label>
                  <Input
                    name="hero_background_image"
                    value={getValue('hero_background_image', '')}
                    onChange={(e) => handleChange('hero_background_image', e.target.value)}
                    placeholder="https://example.com/hero-image.jpg"
                  />
                  <p className="text-sm text-gray-500 mt-1">Leave empty to use default gradient background</p>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <Input
                    label="Properties Per Page"
                    type="number"
                    name="properties_per_page"
                    value={getValue('properties_per_page', 12)}
                    onChange={(e) => handleChange('properties_per_page', parseInt(e.target.value) || 12)}
                    min="6"
                    max="50"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'contact' && (
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="label">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-9 w-5 h-5 text-gray-400" />
                      <Input
                        name="contact_phone"
                        value={getValue('contact_phone', '0717063522')}
                        onChange={(e) => handleChange('contact_phone', e.target.value)}
                        placeholder="0717063522"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="label">WhatsApp Number</label>
                    <div className="relative">
                      <MessageCircle className="absolute left-3 top-9 w-5 h-5 text-gray-400" />
                      <Input
                        name="contact_whatsapp"
                        value={getValue('contact_whatsapp', '254717063522')}
                        onChange={(e) => handleChange('contact_whatsapp', e.target.value)}
                        placeholder="254717063522"
                        className="pl-10"
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Without + or spaces, with country code</p>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <Input
                    label="Email Address"
                    type="email"
                    name="contact_email"
                    value={getValue('contact_email', 'mosesgikera2202@gmail.com')}
                    onChange={(e) => handleChange('contact_email', e.target.value)}
                    placeholder="mosesgikera2202@gmail.com"
                  />
                  <Input
                    label="Physical Address"
                    name="address"
                    value={getValue('address', 'Chuka Ndagani')}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="Chuka Ndagani"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'social' && (
            <Card>
              <CardHeader>
                <CardTitle>Social Media Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="label">Facebook URL</label>
                    <div className="relative">
                      <Facebook className="absolute left-3 top-9 w-5 h-5 text-gray-400" />
                      <Input
                        name="facebook_url"
                        value={getValue('facebook_url', 'https://facebook.com/househuntingkenya')}
                        onChange={(e) => handleChange('facebook_url', e.target.value)}
                        placeholder="https://facebook.com/yourpage"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="label">Twitter/X URL</label>
                    <div className="relative">
                      <Twitter className="absolute left-3 top-9 w-5 h-5 text-gray-400" />
                      <Input
                        name="twitter_url"
                        value={getValue('twitter_url', 'https://twitter.com/househuntingke')}
                        onChange={(e) => handleChange('twitter_url', e.target.value)}
                        placeholder="https://twitter.com/yourhandle"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="label">Instagram URL</label>
                    <div className="relative">
                      <Instagram className="absolute left-3 top-9 w-5 h-5 text-gray-400" />
                      <Input
                        name="instagram_url"
                        value={getValue('instagram_url', 'https://instagram.com/househuntingkenya')}
                        onChange={(e) => handleChange('instagram_url', e.target.value)}
                        placeholder="https://instagram.com/yourhandle"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="label">LinkedIn URL</label>
                    <div className="relative">
                      <Linkedin className="absolute left-3 top-9 w-5 h-5 text-gray-400" />
                      <Input
                        name="linkedin_url"
                        value={getValue('linkedin_url', 'https://linkedin.com/company/househuntingkenya')}
                        onChange={(e) => handleChange('linkedin_url', e.target.value)}
                        placeholder="https://linkedin.com/company/yourcompany"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'appearance' && (
            <Card>
              <CardHeader>
                <CardTitle>Appearance Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-gray-600">Customize the look and feel of your website. More options coming soon.</p>
              </CardContent>
            </Card>
          )}

          {activeTab === 'currency' && (
            <Card>
              <CardHeader>
                <CardTitle>Currency Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Input
                    label="Currency Symbol"
                    name="currency"
                    value={getValue('currency', 'KSh')}
                    onChange={(e) => handleChange('currency', e.target.value)}
                    placeholder="KSh"
                    maxLength={10}
                  />
                  <Input
                    label="Currency Code"
                    name="currency_code"
                    value={getValue('currency_code', 'KES')}
                    onChange={(e) => handleChange('currency_code', e.target.value)}
                    placeholder="KES"
                    maxLength={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-4">Change Password</h4>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                      <label className="label">Current Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="currentPassword"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                          className="input pr-12"
                          placeholder="Enter current password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {passwordErrors.currentPassword && <p className="mt-1.5 text-sm text-red-600">{passwordErrors.currentPassword}</p>}
                    </div>
                    <div>
                      <label className="label">New Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                        className="input"
                        placeholder="Enter new password (min 6 characters)"
                      />
                      {passwordErrors.newPassword && <p className="mt-1.5 text-sm text-red-600">{passwordErrors.newPassword}</p>}
                    </div>
                    <div>
                      <label className="label">Confirm New Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className="input"
                        placeholder="Confirm new password"
                      />
                      {passwordErrors.confirmPassword && <p className="mt-1.5 text-sm text-red-600">{passwordErrors.confirmPassword}</p>}
                    </div>
                    {passwordErrors.form && <p className="text-sm text-red-600">{passwordErrors.form}</p>}
                    {passwordSuccess && <p className="text-sm text-green-600">Password changed successfully!</p>}
                    <Button type="submit" variant="primary">
                      <Shield className="w-4 h-4" />
                      Change Password
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminSettings;