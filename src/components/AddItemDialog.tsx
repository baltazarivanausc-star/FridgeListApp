import { useState } from 'react';
import { X, Edit, Mic, Camera, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { motion, AnimatePresence } from 'motion/react';
import { InventoryItem } from './InventoryPage';
import { scanImage } from '../lib/visionAI';

interface AddItemDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: InventoryItem) => void;
}

const categories = [
  { id: 'meat', name: 'Meat', icon: '🥩' },
  { id: 'vegetables', name: 'Vegetables', icon: '🥦' },
  { id: 'snacks', name: 'Snacks', icon: '🍪' },
  { id: 'drinks', name: 'Drinks', icon: '🥤' },
  { id: 'fruits', name: 'Fruits', icon: '🍎' },
  { id: 'fish', name: 'Fish', icon: '🐟' },
  { id: 'seasonings', name: 'Seasonings', icon: '🧂' },
];

type AddMethod = 'choose' | 'manual' | 'voice' | 'scan';

export function AddItemDialog({ isOpen, onClose, onAddItem }: AddItemDialogProps) {
  const [addMethod, setAddMethod] = useState<AddMethod>('choose');
  const [itemName, setItemName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [showCameraPreview, setShowCameraPreview] = useState(false);

  const handleClose = () => {
    // Stop video stream if active
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);
    }
    setAddMethod('choose');
    setItemName('');
    setSelectedCategory('');
    setIsListening(false);
    setIsScanning(false);
    setShowSuccess(false);
    setShowCameraPreview(false);
    onClose();
  };

  const handleAddManually = () => {
    if (!itemName || !selectedCategory) return;

    const category = categories.find(c => c.id === selectedCategory);
    const newItem: InventoryItem = {
      id: `item-${Date.now()}`,
      name: itemName,
      icon: category?.icon || '🍽️',
      category: selectedCategory,
      addedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      addedTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };

    onAddItem(newItem);
    setSuccessMessage(`Yay! ${itemName} added to ${category?.name} section ${category?.icon}✨`);
    setShowSuccess(true);

    setTimeout(() => {
      handleClose();
    }, 2000);
  };

  const handleVoiceInput = () => {
    setIsListening(true);

    // Check if browser supports Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback to demo mode if not supported
      setTimeout(() => {
        const exampleItem = 'Milk';
        const exampleCategory = 'drinks';

        setItemName(exampleItem);
        setSelectedCategory(exampleCategory);
        setIsListening(false);

        const category = categories.find(c => c.id === exampleCategory);
        const newItem: InventoryItem = {
          id: `item-${Date.now()}`,
          name: exampleItem,
          icon: category?.icon || '🥛',
          category: exampleCategory,
          addedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          addedTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        };

        onAddItem(newItem);
        setSuccessMessage(`Got it! ${exampleItem} added to ${category?.name} ${category?.icon}`);
        setShowSuccess(true);

        setTimeout(() => {
          handleClose();
        }, 2000);
      }, 2000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      console.log('Heard:', transcript);

      // Parse the transcript to extract item name and category
      let detectedItem = '';
      let detectedCategory = '';

      // Try to match category keywords
      for (const cat of categories) {
        if (transcript.includes(cat.name.toLowerCase())) {
          detectedCategory = cat.id;
          // Remove category name from transcript to get item name
          detectedItem = transcript
            .replace(cat.name.toLowerCase(), '')
            .replace(/add|to|the/gi, '')
            .trim();
          break;
        }
      }

      // If no category detected, try to infer from item name
      if (!detectedCategory) {
        detectedItem = transcript.replace(/add|to|the/gi, '').trim();
        // Default to snacks if can't determine
        detectedCategory = 'snacks';
      }

      setItemName(detectedItem);
      setSelectedCategory(detectedCategory);
      setIsListening(false);

      const category = categories.find(c => c.id === detectedCategory);
      const newItem: InventoryItem = {
        id: `item-${Date.now()}`,
        name: detectedItem,
        icon: category?.icon || '🍽️',
        category: detectedCategory,
        addedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        addedTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };

      onAddItem(newItem);
      setSuccessMessage(`Got it! ${detectedItem} added to ${category?.name} ${category?.icon}`);
      setShowSuccess(true);

      setTimeout(() => {
        handleClose();
      }, 2000);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setAddMethod('choose');
    };

    recognition.start();
  };

  const handleScanItem = async () => {
    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });

      setVideoStream(stream);
      setShowCameraPreview(true);
    } catch (error) {
      console.error('Camera access error:', error);
      alert('Unable to access camera. Please make sure you have granted camera permissions.');
      setAddMethod('choose');
    }
  };

  const handleCapturePhoto = async () => {
    if (!videoStream) return;

    setIsScanning(true);
    setShowCameraPreview(false);

    try {
      // Create video element to capture current frame
      const video = document.createElement('video');
      video.srcObject = videoStream;
      video.play();

      // Wait for video to be ready
      await new Promise(resolve => setTimeout(resolve, 500));

      // Capture frame
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);

      // Stop camera
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);

      // Convert to blob and scan
      canvas.toBlob(async (blob) => {
        if (!blob) {
          throw new Error('Failed to capture image');
        }

        // Scan with Vision AI
        const result = await scanImage(blob);

        setIsScanning(false);

        const category = categories.find(c => c.id === result.category);
        const newItem: InventoryItem = {
          id: `item-${Date.now()}`,
          name: result.itemName,
          icon: result.icon,
          category: result.category,
          addedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          addedTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        };

        onAddItem(newItem);
        setSuccessMessage(`${result.itemName} added to ${category?.name} ${result.icon}📦`);
        setShowSuccess(true);

        setTimeout(() => {
          handleClose();
        }, 2000);
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('Capture error:', error);
      setIsScanning(false);
      alert('Failed to capture photo. Please try again.');
      setAddMethod('choose');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
        onClick={handleClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-t-3xl w-full max-w-[400px] p-6 pb-8 shadow-2xl"
        >
          {/* Success Animation */}
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
                className="text-6xl mb-4"
              >
                🧊
              </motion.div>
              <p className="text-gray-700">{successMessage}</p>
            </motion.div>
          )}

          {/* Choose Method */}
          {!showSuccess && addMethod === 'choose' && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-gray-900 text-xl">Add New Item</h2>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setAddMethod('manual')}
                  className="w-full bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                    <Edit className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="text-gray-900">Add Manually</h3>
                    <p className="text-gray-600 text-sm">Type item details</p>
                  </div>
                  <span className="text-2xl">✍️</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setAddMethod('voice');
                    handleVoiceInput();
                  }}
                  className="w-full bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                    <Mic className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="text-gray-900">Voice Input</h3>
                    <p className="text-gray-600 text-sm">Speak to add item</p>
                  </div>
                  <span className="text-2xl">🎤</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setAddMethod('scan');
                    handleScanItem();
                  }}
                  className="w-full bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                    <Camera className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="text-gray-900">Scan Item</h3>
                    <p className="text-gray-600 text-sm">Use camera to scan</p>
                  </div>
                  <span className="text-2xl">📷</span>
                </motion.button>
              </div>
            </>
          )}

          {/* Manual Form */}
          {!showSuccess && addMethod === 'manual' && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-gray-900 text-xl">Add Manually</h2>
                <button
                  onClick={() => setAddMethod('choose')}
                  className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="itemName" className="text-gray-700 mb-2 block">
                    Name of the Item
                  </Label>
                  <Input
                    id="itemName"
                    type="text"
                    placeholder="e.g., Milk, Chicken, Apple"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="h-12 rounded-xl bg-gray-100 border-none"
                  />
                </div>

                <div>
                  <Label htmlFor="category" className="text-gray-700 mb-2 block">
                    Category
                  </Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="h-12 rounded-xl bg-gray-100 border-none">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          <span className="flex items-center gap-2">
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleAddManually}
                  disabled={!itemName || !selectedCategory}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 text-white"
                >
                  Add Item
                </Button>
              </div>
            </>
          )}

          {/* Voice Input Animation */}
          {!showSuccess && addMethod === 'voice' && isListening && (
            <div className="text-center py-12">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-24 h-24 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full mx-auto mb-6 flex items-center justify-center"
              >
                <Mic className="w-12 h-12 text-white" />
              </motion.div>
              <h3 className="text-gray-900 mb-2">Listening...</h3>
              <p className="text-gray-600 text-sm">Say "Add [item] to [category]"</p>
              <div className="flex justify-center gap-2 mt-6">
                <motion.div
                  animate={{ height: [10, 30, 10] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: 0 }}
                  className="w-1 bg-blue-400 rounded-full"
                />
                <motion.div
                  animate={{ height: [10, 30, 10] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: 0.1 }}
                  className="w-1 bg-cyan-400 rounded-full"
                />
                <motion.div
                  animate={{ height: [10, 30, 10] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}
                  className="w-1 bg-blue-400 rounded-full"
                />
              </div>
            </div>
          )}

          {/* Camera Preview */}
          {!showSuccess && addMethod === 'scan' && showCameraPreview && videoStream && (
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-gray-900 text-xl">Position Item</h2>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <video
                ref={(video) => {
                  if (video && videoStream) {
                    video.srcObject = videoStream;
                    video.play();
                  }
                }}
                autoPlay
                playsInline
                className="w-full h-64 object-cover rounded-2xl mb-4 bg-black"
              />

              <p className="text-gray-600 text-sm text-center mb-4">
                Position the food item in the camera and tap capture
              </p>

              <Button
                onClick={handleCapturePhoto}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5" />
                Capture Photo
              </Button>
            </div>
          )}

          {/* Scanning Animation */}
          {!showSuccess && addMethod === 'scan' && isScanning && (
            <div className="text-center py-12">
              <div className="relative w-48 h-48 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-green-400 rounded-2xl"></div>
                <motion.div
                  animate={{ y: [0, 180, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="absolute left-0 right-0 h-1 bg-green-400 shadow-lg shadow-green-400/50"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera className="w-16 h-16 text-gray-400" />
                </div>
              </div>
              <h3 className="text-gray-900 mb-2">Scanning item...</h3>
              <p className="text-gray-600 text-sm">Using Google Vision AI</p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
