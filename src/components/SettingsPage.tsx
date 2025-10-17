import { useState } from 'react';
import { ArrowLeft, Edit, Mic, Wifi, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { motion, AnimatePresence } from 'motion/react';
import { BottomNavigation } from './BottomNavigation';

interface SettingsPageProps {
  userName: string;
  userEmail: string;
  userAvatar: string;
  onBack: () => void;
  onUpdateProfile: (name: string, avatar: string) => void;
  onNavigateToInventory: () => void;
  onNavigateToShoppingList: () => void;
  onNavigateToHistory: () => void;
}

export function SettingsPage({ userName, userEmail, userAvatar, onBack, onUpdateProfile, onNavigateToInventory, onNavigateToShoppingList, onNavigateToHistory }: SettingsPageProps) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(userName);
  const [selectedAvatar, setSelectedAvatar] = useState(userAvatar);
  
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceSaved, setVoiceSaved] = useState(false);
  
  const [connectedDevices, setConnectedDevices] = useState({
    alexa: false,
    homepod: false,
    google: false
  });
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const avatarOptions = ['🧊', '🍓', '🥑', '🍕', '🍰', '🌮', '🍜', '🥗'];

  const handleSaveProfile = () => {
    onUpdateProfile(editName, selectedAvatar);
    setIsEditingProfile(false);
    showSuccessMessage('Profile updated successfully! ✨');
  };

  const handleRecordVoice = () => {
    setIsRecordingVoice(true);
    
    // Simulate voice recording
    setTimeout(() => {
      setIsRecordingVoice(false);
      setVoiceSaved(true);
      showSuccessMessage('Voice saved successfully! 🎤 The fridge now recognizes your voice.');
    }, 3000);
  };

  const handleConnectDevice = (device: 'alexa' | 'homepod' | 'google') => {
    setConnectedDevices(prev => ({
      ...prev,
      [device]: !prev[device]
    }));
    
    const deviceNames = {
      alexa: 'Amazon Alexa',
      homepod: 'Apple HomePod',
      google: 'Google Assistant'
    };
    
    if (!connectedDevices[device]) {
      showSuccessMessage(`Connected to ${deviceNames[device]}! 🎉`);
    } else {
      showSuccessMessage(`Disconnected from ${deviceNames[device]}.`);
    }
  };

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="h-full bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 flex flex-col relative overflow-hidden">
      {/* Success Message */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.8 }}
            animate={{ opacity: 1, y: 20, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.8 }}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-2xl shadow-2xl px-6 py-3 border-2 border-cyan-200"
          >
            <div className="flex items-center gap-2">
              <motion.span
                animate={{ rotate: [0, 20, -20, 0] }}
                transition={{ duration: 0.5, repeat: 2 }}
                className="text-2xl"
              >
                🧊
              </motion.span>
              <p className="text-gray-700">{successMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <h1 className="text-gray-900 text-2xl mb-1">Settings ⚙️</h1>
        <p className="text-gray-600 text-sm">Customize your FridgeList experience</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24">
        {/* Profile Section */}
        <div className="mb-6">
          <h2 className="text-gray-900 mb-3">Profile</h2>
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="text-4xl bg-gradient-to-br from-cyan-100 to-blue-100">
                  {userAvatar}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h3 className="text-gray-900 mb-1">Hello, {userName}!</h3>
                <p className="text-gray-600 text-sm">{userEmail}</p>
              </div>
              
              <button
                onClick={() => setIsEditingProfile(!isEditingProfile)}
                className="w-10 h-10 bg-cyan-100 hover:bg-cyan-200 rounded-full flex items-center justify-center transition-colors"
              >
                <Edit className="w-5 h-5 text-cyan-600" />
              </button>
            </div>

            <p className="text-gray-500 text-sm">
              Customize your fridge profile 🍓👋
            </p>

            {/* Edit Profile Form */}
            <AnimatePresence>
              {isEditingProfile && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-100"
                >
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name" className="text-gray-700 mb-2 block">
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-10 rounded-xl bg-gray-100 border-none"
                      />
                    </div>

                    <div>
                      <Label className="text-gray-700 mb-2 block">
                        Choose Avatar
                      </Label>
                      <div className="grid grid-cols-4 gap-2">
                        {avatarOptions.map((avatar) => (
                          <motion.button
                            key={avatar}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setSelectedAvatar(avatar)}
                            className={`w-full aspect-square rounded-xl flex items-center justify-center text-3xl transition-all ${
                              selectedAvatar === avatar
                                ? 'bg-cyan-200 ring-2 ring-cyan-400'
                                : 'bg-gray-100 hover:bg-gray-200'
                            }`}
                          >
                            {avatar}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <Button
                      onClick={handleSaveProfile}
                      className="w-full h-10 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 text-white"
                    >
                      Save Changes
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Voice Input Setup */}
        <div className="mb-6">
          <h2 className="text-gray-900 mb-3 flex items-center gap-2">
            <span>🎙</span>
            <span>Voice Input Setup</span>
          </h2>
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 shadow-md border border-blue-100">
            <p className="text-gray-700 text-sm mb-4">
              Record your voice for personalized voice recognition. The fridge will greet you by recognizing your tone!
            </p>

            {voiceSaved && !isRecordingVoice && (
              <div className="bg-white rounded-xl p-3 mb-4 flex items-center gap-2 border border-green-200">
                <span className="text-xl">✅</span>
                <span className="text-green-700 text-sm">Voice profile saved</span>
              </div>
            )}

            {isRecordingVoice ? (
              <div className="text-center py-6">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-20 h-20 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full mx-auto mb-4 flex items-center justify-center"
                >
                  <Mic className="w-10 h-10 text-white" />
                </motion.div>
                <p className="text-gray-700 mb-2">Recording...</p>
                <div className="flex justify-center gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [8, 24, 8] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                      className="w-1 bg-blue-400 rounded-full"
                    />
                  ))}
                </div>
              </div>
            ) : (
              <Button
                onClick={handleRecordVoice}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-white flex items-center justify-center gap-2"
              >
                <Mic className="w-5 h-5" />
                <span>{voiceSaved ? 'Re-record Voice' : 'Record Your Voice'}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Device Connection */}
        <div className="mb-6">
          <h2 className="text-gray-900 mb-3 flex items-center gap-2">
            <span>📡</span>
            <span>Device Connection</span>
          </h2>
          <div className="space-y-3">
            {/* Amazon Alexa */}
            <div className="bg-white rounded-2xl p-4 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">🔊</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 mb-1">Amazon Alexa Echo Dot</h3>
                  <p className="text-gray-500 text-xs">
                    {connectedDevices.alexa ? 'Connected' : 'Not connected'}
                  </p>
                </div>

                <button
                  onClick={() => handleConnectDevice('alexa')}
                  className={`px-4 py-2 rounded-xl text-sm transition-all ${
                    connectedDevices.alexa
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {connectedDevices.alexa ? (
                    <span className="flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      <span>Connected</span>
                    </span>
                  ) : (
                    'Connect'
                  )}
                </button>
              </div>
            </div>

            {/* Apple HomePod */}
            <div className="bg-white rounded-2xl p-4 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">🎵</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 mb-1">Apple HomePod</h3>
                  <p className="text-gray-500 text-xs">
                    {connectedDevices.homepod ? 'Connected' : 'Not connected'}
                  </p>
                </div>

                <button
                  onClick={() => handleConnectDevice('homepod')}
                  className={`px-4 py-2 rounded-xl text-sm transition-all ${
                    connectedDevices.homepod
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {connectedDevices.homepod ? (
                    <span className="flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      <span>Connected</span>
                    </span>
                  ) : (
                    'Connect'
                  )}
                </button>
              </div>
            </div>

            {/* Google Assistant */}
            <div className="bg-white rounded-2xl p-4 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-red-400 via-yellow-400 to-blue-400 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">🎙️</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 mb-1">Google Assistant</h3>
                  <p className="text-gray-500 text-xs">
                    {connectedDevices.google ? 'Connected' : 'Not connected'}
                  </p>
                </div>

                <button
                  onClick={() => handleConnectDevice('google')}
                  className={`px-4 py-2 rounded-xl text-sm transition-all ${
                    connectedDevices.google
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {connectedDevices.google ? (
                    <span className="flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      <span>Connected</span>
                    </span>
                  ) : (
                    'Connect'
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-2xl p-4 mt-4 border border-blue-100">
            <p className="text-blue-700 text-sm">
              💡 <strong>Tip:</strong> Say "Hey Alexa, what's in my fridge?" or "Add milk to FridgeList" to control your fridge with voice!
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab="settings"
        onNavigateToHome={onBack}
        onNavigateToInventory={onNavigateToInventory}
        onNavigateToShoppingList={onNavigateToShoppingList}
        onNavigateToHistory={onNavigateToHistory}
        onNavigateToSettings={() => {}}
      />
    </div>
  );
}
