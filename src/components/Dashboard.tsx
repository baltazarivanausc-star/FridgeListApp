import { useState } from 'react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';
import { InventoryItem } from './InventoryPage';
import { AddItemDialog } from './AddItemDialog';
import { BottomNavigation } from './BottomNavigation';

interface DashboardProps {
  userName: string;
  inventoryItems: InventoryItem[];
  totalItems: number;
  suggestions: any[];
  onUseItem: (item: InventoryItem) => void;
  onRemoveItem: (item: InventoryItem) => void;
  onAddItem: (item: InventoryItem) => void;
  onAddToShoppingList: (suggestionId: string) => void;
  onDismissSuggestion: (suggestionId: string) => void;
  onNavigateToInventory: () => void;
  onNavigateToShoppingList: () => void;
  onNavigateToHistory: () => void;
  onNavigateToSettings: () => void;
}

export function Dashboard({ 
  userName, 
  inventoryItems, 
  totalItems, 
  suggestions,
  onUseItem,
  onRemoveItem,
  onAddItem,
  onAddToShoppingList,
  onDismissSuggestion,
  onNavigateToInventory,
  onNavigateToShoppingList,
  onNavigateToHistory,
  onNavigateToSettings
}: DashboardProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good Morning', emoji: '☀️', bg: 'from-yellow-100 to-orange-100' };
    if (hour < 18) return { text: 'Good Afternoon', emoji: '🌤', bg: 'from-blue-100 to-cyan-100' };
    return { text: 'Good Evening', emoji: '🌙', bg: 'from-indigo-100 to-purple-100' };
  };

  const greeting = getGreeting();



  return (
    <div className="h-full bg-gray-50 flex flex-col relative">
      {/* Personalized Greeting Section */}
      <div className={`bg-gradient-to-br ${greeting.bg} px-6 pt-12 pb-6 shadow-sm relative overflow-hidden`}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-gray-900 text-2xl mb-1 flex items-center gap-2">
              <span>{greeting.emoji}</span>
              <span>{greeting.text}, {userName}!</span>
            </h1>
          </div>
          
          {/* Animated Mini Fridge Character */}
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 10, 0],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
            className="ml-3"
          >
            <div className="relative w-16 h-20 bg-gradient-to-b from-cyan-300 to-cyan-400 rounded-xl shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-400 to-cyan-500 rounded-xl border-2 border-white/30">
                {/* Freezer line */}
                <div className="h-6 border-b-2 border-white/30"></div>
                {/* Handle */}
                <div className="absolute top-8 right-1 w-1 h-4 bg-white/60 rounded-full"></div>
                {/* Face */}
                <div className="absolute top-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                  <div className="flex gap-2 mb-1">
                    <motion.div
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 0.3, repeat: Infinity, repeatDelay: 2 }}
                      className="w-1.5 h-1.5 bg-gray-800 rounded-full"
                    ></motion.div>
                    <motion.div
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 0.3, repeat: Infinity, repeatDelay: 2 }}
                      className="w-1.5 h-1.5 bg-gray-800 rounded-full"
                    ></motion.div>
                  </div>
                  <div className="w-4 h-2 border-b-2 border-gray-800 rounded-b-full"></div>
                </div>
              </div>
              <div className="absolute -bottom-0.5 left-1 w-2 h-1.5 bg-gray-400 rounded"></div>
              <div className="absolute -bottom-0.5 right-1 w-2 h-1.5 bg-gray-400 rounded"></div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Inventory Overview */}
      <div className="bg-white px-6 py-4 shadow-sm border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-gray-600 text-sm">You have</span>
            <motion.span
              key={totalItems}
              initial={{ scale: 1.5, color: '#06b6d4' }}
              animate={{ scale: 1, color: '#4b5563' }}
              transition={{ duration: 0.5 }}
              className="text-2xl"
            >
              {totalItems}
            </motion.span>
            <span className="text-gray-600 text-sm">items across your fridge.</span>
          </div>
        </div>
        <Button 
          className="mt-3 h-9 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 text-white text-sm px-4"
          onClick={onNavigateToInventory}
        >
          View All Items
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-32 px-6 pt-4">
        {/* Daily Snapshot - Did you use any items today? */}
        <div className="mb-6">
          <h2 className="text-gray-900 mb-3">Did you use any items today?</h2>
          
          <div className="space-y-2">
            <AnimatePresence>
              {inventoryItems.slice(0, 5).map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-2xl p-4 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-xl flex items-center justify-center text-2xl">
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <span className="text-gray-900">{item.name} {item.icon}</span>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onUseItem(item)}
                        className="w-9 h-9 bg-green-100 hover:bg-green-200 rounded-xl flex items-center justify-center transition-colors"
                      >
                        <span className="text-lg">✅</span>
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onRemoveItem(item)}
                        className="w-9 h-9 bg-red-100 hover:bg-red-200 rounded-xl flex items-center justify-center transition-colors"
                      >
                        <span className="text-lg">❌</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Smart Suggestions */}
        {suggestions.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-gray-900">Smart Suggestions</h2>
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-xl"
              >
                🧊
              </motion.div>
            </div>
            
            <div className="space-y-3">
              <AnimatePresence>
                {suggestions.map((suggestion) => (
                  <motion.div
                    key={suggestion.id}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 100 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-4 shadow-sm border border-cyan-100"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">
                        {suggestion.icon}
                      </div>
                      <p className="flex-1 text-gray-700 text-sm pt-2">
                        {suggestion.message}
                      </p>
                    </div>
                    
                    <div className="flex gap-2 justify-end">
                      <Button
                        onClick={() => onAddToShoppingList(suggestion.id)}
                        className="h-9 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 text-white text-sm px-4 flex items-center gap-2"
                      >
                        <span>🛒</span>
                        <span>Yes</span>
                      </Button>
                      <Button
                        onClick={() => onDismissSuggestion(suggestion.id)}
                        variant="outline"
                        className="h-9 rounded-xl text-sm px-4 border-cyan-200 flex items-center gap-2"
                      >
                        <span>⏰</span>
                        <span>Not Now</span>
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {/* Friendly Fridge Message */}
              {suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-purple-50 rounded-2xl p-4 border border-purple-100"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🧊</span>
                    <p className="text-purple-700 text-sm italic">
                      "Don't forget to restock your essentials!"
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* Empty State */}
        {suggestions.length === 0 && inventoryItems.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="text-6xl mb-3">🧊</div>
            <p className="text-gray-500">Your fridge is looking empty!</p>
            <p className="text-gray-400 text-sm mt-1">Start adding items to get organized.</p>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowAddDialog(true)}
        className="absolute bottom-24 right-6 w-16 h-16 bg-gradient-to-br from-cyan-400 via-blue-400 to-purple-500 rounded-full shadow-2xl flex items-center justify-center hover:shadow-3xl"
      >
        <div className="text-white text-3xl">+</div>
      </motion.button>

      {/* Add Item Dialog */}
      <AddItemDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onAddItem={onAddItem}
      />

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab="home"
        onNavigateToHome={() => {}}
        onNavigateToInventory={onNavigateToInventory}
        onNavigateToShoppingList={onNavigateToShoppingList}
        onNavigateToHistory={onNavigateToHistory}
        onNavigateToSettings={onNavigateToSettings}
      />
    </div>
  );
}
