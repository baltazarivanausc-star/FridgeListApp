import { useState } from 'react';
import { ArrowLeft, Plus, ShoppingBasket } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { motion, AnimatePresence } from 'motion/react';
import { BottomNavigation } from './BottomNavigation';

export interface ShoppingListItem {
  id: string;
  name: string;
  icon: string;
  dateAdded: string;
}

interface ShoppingListPageProps {
  userName: string;
  items: ShoppingListItem[];
  onPurchased: (item: ShoppingListItem) => void;
  onDelete: (item: ShoppingListItem) => void;
  onAddToList: (itemName: string, icon: string) => void;
  onBack: () => void;
  onNavigateToInventory: () => void;
  onNavigateToHistory: () => void;
  onNavigateToSettings: () => void;
}

export function ShoppingListPage({ userName, items, onPurchased, onDelete, onAddToList, onBack, onNavigateToInventory, onNavigateToHistory, onNavigateToSettings }: ShoppingListPageProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [showMascotMessage, setShowMascotMessage] = useState(false);
  const [mascotMessage, setMascotMessage] = useState('');

  const showMascotReaction = (message: string) => {
    setMascotMessage(message);
    setShowMascotMessage(true);
    setTimeout(() => setShowMascotMessage(false), 3000);
  };

  const handlePurchased = (item: ShoppingListItem) => {
    onPurchased(item);
    showMascotReaction(`Yay! You bought ${item.name}! ${item.icon}🎉`);
  };

  const handleDelete = (item: ShoppingListItem) => {
    onDelete(item);
    showMascotReaction(`Okay! I removed ${item.name} ${item.icon} from your list.`);
  };

  const handleAddItem = () => {
    if (!newItemName.trim()) return;
    
    onAddToList(newItemName, '🛒');
    setNewItemName('');
    setShowAddDialog(false);
    showMascotReaction(`${newItemName} added to your shopping list! ✨`);
  };

  return (
    <div className="h-full bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 flex flex-col relative overflow-hidden">
      {/* Mascot Reaction Popup */}
      <AnimatePresence>
        {showMascotMessage && (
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
              <p className="text-gray-700">{mascotMessage}</p>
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

        <div className="flex items-center gap-3">
          <div className="flex-1">
            <h1 className="text-gray-900 text-2xl mb-1">Shopping List 🛒</h1>
            <p className="text-gray-600 text-sm">{items.length} items to buy</p>
          </div>
          
          {/* Animated Shopping Basket */}
          <motion.div
            animate={{ 
              y: [0, -5, 0],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 1
            }}
            className="text-4xl"
          >
            🛒
          </motion.div>
        </div>
      </div>

      {/* Shopping List Items */}
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-32">
        {items.length > 0 ? (
          <div className="space-y-3">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 100, transition: { duration: 0.3 } }}
                  className="bg-white rounded-2xl p-4 shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                      {item.icon}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-gray-900 mb-1">
                        {item.name} {item.icon}
                      </h3>
                      <p className="text-gray-500 text-sm">
                        Added on {item.dateAdded}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handlePurchased(item)}
                        className="w-10 h-10 bg-green-100 hover:bg-green-200 rounded-xl flex items-center justify-center transition-colors"
                      >
                        <span className="text-lg">✅</span>
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(item)}
                        className="w-10 h-10 bg-red-100 hover:bg-red-200 rounded-xl flex items-center justify-center transition-colors"
                      >
                        <span className="text-lg">❌</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h3 className="text-gray-700 mb-2">Your list is empty</h3>
            <p className="text-gray-500 text-sm mb-6">
              Add items you need to buy!
            </p>
            <Button
              onClick={() => setShowAddDialog(true)}
              className="h-10 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 text-white px-6"
            >
              Add Your First Item
            </Button>
          </div>
        )}
      </div>

      {/* Floating Add Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowAddDialog(true)}
        className="absolute bottom-24 right-6 w-16 h-16 bg-gradient-to-br from-cyan-400 via-blue-400 to-purple-500 rounded-full shadow-2xl flex items-center justify-center"
      >
        <motion.div
          animate={{ rotate: [0, 90, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
        >
          <Plus className="w-8 h-8 text-white" />
        </motion.div>
      </motion.button>

      {/* Add Item Dialog */}
      <AnimatePresence>
        {showAddDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 z-50 flex items-end justify-center"
            onClick={() => setShowAddDialog(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl w-full p-6 pb-8 shadow-2xl"
            >
              <h2 className="text-gray-900 text-xl mb-4">Add to Shopping List</h2>
              
              <div className="space-y-4">
                <Input
                  type="text"
                  placeholder="e.g., Eggs, Bread, Milk"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                  className="h-12 rounded-xl bg-gray-100 border-none"
                  autoFocus
                />

                <div className="flex gap-3">
                  <Button
                    onClick={handleAddItem}
                    disabled={!newItemName.trim()}
                    className="flex-1 h-12 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 text-white"
                  >
                    Add Item
                  </Button>
                  <Button
                    onClick={() => setShowAddDialog(false)}
                    variant="outline"
                    className="h-12 rounded-xl px-6"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab="shopping"
        onNavigateToHome={onBack}
        onNavigateToInventory={onNavigateToInventory}
        onNavigateToShoppingList={() => {}}
        onNavigateToHistory={onNavigateToHistory}
        onNavigateToSettings={onNavigateToSettings}
      />
    </div>
  );
}
