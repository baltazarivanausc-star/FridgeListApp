import { useState } from 'react';
import { Search, Filter, ChevronRight, ArrowLeft, Plus } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';
import { AddItemDialog } from './AddItemDialog';
import { BottomNavigation } from './BottomNavigation';

export interface InventoryItem {
  id: string;
  name: string;
  icon: string;
  category: string;
  addedDate: string;
  addedTime: string;
}

interface InventoryPageProps {
  userName: string;
  items: InventoryItem[];
  onUseItem: (item: InventoryItem) => void;
  onRemoveItem: (item: InventoryItem) => void;
  onAddItem: (item: InventoryItem) => void;
  onBack: () => void;
  onNavigateToShoppingList: () => void;
  onNavigateToHistory: () => void;
  onNavigateToSettings: () => void;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  gradient: string;
}

const categories: Category[] = [
  { id: 'meat', name: 'Meat', icon: '🥩', color: 'from-red-100 to-pink-100', gradient: 'bg-gradient-to-br from-red-100 to-pink-100' },
  { id: 'vegetables', name: 'Vegetables', icon: '🥦', color: 'from-green-100 to-emerald-100', gradient: 'bg-gradient-to-br from-green-100 to-emerald-100' },
  { id: 'snacks', name: 'Snacks', icon: '🍪', color: 'from-amber-100 to-orange-100', gradient: 'bg-gradient-to-br from-amber-100 to-orange-100' },
  { id: 'drinks', name: 'Drinks', icon: '🥤', color: 'from-blue-100 to-cyan-100', gradient: 'bg-gradient-to-br from-blue-100 to-cyan-100' },
  { id: 'fruits', name: 'Fruits', icon: '🍎', color: 'from-rose-100 to-red-100', gradient: 'bg-gradient-to-br from-rose-100 to-red-100' },
  { id: 'fish', name: 'Fish', icon: '🐟', color: 'from-sky-100 to-blue-100', gradient: 'bg-gradient-to-br from-sky-100 to-blue-100' },
  { id: 'seasonings', name: 'Seasonings', icon: '🧂', color: 'from-gray-100 to-slate-100', gradient: 'bg-gradient-to-br from-gray-100 to-slate-100' },
];

export function InventoryPage({ userName, items, onUseItem, onRemoveItem, onAddItem, onBack, onNavigateToShoppingList, onNavigateToHistory, onNavigateToSettings }: InventoryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showFridgeReaction, setShowFridgeReaction] = useState(false);
  const [reactionMessage, setReactionMessage] = useState('');

  const getCategoryItems = (categoryId: string) => {
    return items.filter(item => item.category === categoryId);
  };

  const handleUseItem = (item: InventoryItem) => {
    onUseItem(item);
    triggerFridgeReaction(`Yum! You just used your ${item.name} ${item.icon}`);
  };

  const handleRemoveItem = (item: InventoryItem) => {
    onRemoveItem(item);
    triggerFridgeReaction(`Item removed! ${item.name} ${item.icon}`);
  };

  const triggerFridgeReaction = (message: string) => {
    setReactionMessage(message);
    setShowFridgeReaction(true);
    setTimeout(() => setShowFridgeReaction(false), 3000);
  };

  const filteredItems = selectedCategory
    ? getCategoryItems(selectedCategory.id).filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // If a category is selected, render the detail view only
  if (selectedCategory) {
    return (
      <div className="h-full bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 flex flex-col">
        {/* Fridge Reaction Popup */}
        <AnimatePresence>
          {showFridgeReaction && (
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
                <p className="text-gray-700">{reactionMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category Header */}
        <div className={`${selectedCategory.gradient} px-6 pt-12 pb-6 shadow-sm`}>
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className="w-10 h-10 bg-white/50 backdrop-blur rounded-full flex items-center justify-center hover:bg-white/70 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div className="flex items-center gap-2 flex-1">
              <span className="text-5xl">{selectedCategory.icon}</span>
              <div>
                <h2 className="text-gray-900 text-2xl">{selectedCategory.name}</h2>
                <p className="text-gray-700 text-sm">{filteredItems.length} items</p>
              </div>
            </div>
          </div>

          {/* Search in Category */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
            <Input
              type="text"
              placeholder={`Search in ${selectedCategory.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 rounded-xl bg-white/70 backdrop-blur border-none"
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-6 pb-32">
          {filteredItems.length > 0 ? (
            <div className="space-y-3">
              <AnimatePresence>
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-2xl p-4 shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                        {item.icon}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-gray-900 mb-1">
                          {item.name} {item.icon}
                        </h3>
                        <p className="text-gray-500 text-sm">
                          Saved on {item.addedDate}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {item.addedTime}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2">
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleUseItem(item)}
                          className="w-10 h-10 bg-green-100 hover:bg-green-200 rounded-xl flex items-center justify-center transition-colors"
                        >
                          <span className="text-lg">✅</span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleRemoveItem(item)}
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
              <div className="text-6xl mb-4">{selectedCategory.icon}</div>
              <h3 className="text-gray-700 mb-2">No items yet</h3>
              <p className="text-gray-500 text-sm">
                Add your first {selectedCategory.name.toLowerCase()} item!
              </p>
            </div>
          )}
        </div>

        {/* Floating Add Button for Category */}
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
        <AddItemDialog
          isOpen={showAddDialog}
          onClose={() => setShowAddDialog(false)}
          onAddItem={onAddItem}
        />

        {/* Bottom Navigation */}
        <BottomNavigation
          activeTab="inventory"
          onNavigateToHome={onBack}
          onNavigateToInventory={() => {}}
          onNavigateToShoppingList={onNavigateToShoppingList}
          onNavigateToHistory={onNavigateToHistory}
          onNavigateToSettings={onNavigateToSettings}
        />
      </div>
    );
  }

  // Otherwise render the category grid view
  return (
    <div className="h-full bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 flex flex-col relative">
      {/* Fridge Reaction Popup */}
      <AnimatePresence>
        {showFridgeReaction && (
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
              <p className="text-gray-700">{reactionMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Grid View */}
      {!selectedCategory && (
        <>
          {/* Header */}
          <div className="bg-white px-6 pt-12 pb-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={onBack}
                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-gray-900 text-2xl flex-1">
                Here's what's inside your fridge, {userName}! 🧃🍓
              </h1>
              
              {/* Animated Fridge Character */}
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 2
                }}
                className="ml-2"
              >
                <div className="relative w-12 h-16 bg-gradient-to-b from-cyan-300 to-cyan-400 rounded-lg shadow-md">
                  <div className="absolute inset-0 bg-gradient-to-b from-cyan-400 to-cyan-500 rounded-lg border-2 border-white/30">
                    <div className="h-5 border-b-2 border-white/30"></div>
                    <div className="absolute top-6 right-0.5 w-1 h-3 bg-white/60 rounded-full"></div>
                    <div className="absolute top-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                      <div className="flex gap-1.5">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                          className="w-1 h-1 bg-gray-800 rounded-full"
                        ></motion.div>
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                          className="w-1 h-1 bg-gray-800 rounded-full"
                        ></motion.div>
                      </div>
                      <div className="w-3 h-1.5 border-b border-gray-800 rounded-b-full mt-0.5"></div>
                    </div>
                  </div>
                  <div className="absolute -bottom-0.5 left-1 w-1.5 h-1 bg-gray-400 rounded"></div>
                  <div className="absolute -bottom-0.5 right-1 w-1.5 h-1 bg-gray-400 rounded"></div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Category Grid */}
          <div className="flex-1 overflow-y-auto px-6 py-6 pb-24">
            <div className="grid grid-cols-2 gap-4">
              {categories.map((category, index) => {
                const itemCount = getCategoryItems(category.id).length;
                return (
                  <motion.button
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(category)}
                    className={`${category.gradient} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all relative overflow-hidden`}
                  >
                    <div className="text-5xl mb-3">{category.icon}</div>
                    <h3 className="text-gray-800 mb-1">{category.name}</h3>
                    <p className="text-gray-600 text-sm">{itemCount} items</p>
                    
                    {/* Shine effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    />
                  </motion.button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Add Item Dialog */}
      <AddItemDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onAddItem={onAddItem}
      />

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab="inventory"
        onNavigateToHome={onBack}
        onNavigateToInventory={() => {}}
        onNavigateToShoppingList={onNavigateToShoppingList}
        onNavigateToHistory={onNavigateToHistory}
        onNavigateToSettings={onNavigateToSettings}
      />
    </div>
  );
}
