import { useState } from 'react';
import { ArrowLeft, Filter, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { motion, AnimatePresence } from 'motion/react';
import { BottomNavigation } from './BottomNavigation';

export interface HistoryEntry {
  id: string;
  action: 'added' | 'removed' | 'purchased';
  itemName: string;
  icon: string;
  category: string;
  date: string;
  time: string;
  timestamp: number;
}

interface HistoryPageProps {
  userName: string;
  history: HistoryEntry[];
  onBack: () => void;
  onNavigateToInventory: () => void;
  onNavigateToShoppingList: () => void;
  onNavigateToSettings: () => void;
}

export function HistoryPage({ userName, history, onBack, onNavigateToInventory, onNavigateToShoppingList, onNavigateToSettings }: HistoryPageProps) {
  const [sortBy, setSortBy] = useState<'date' | 'category'>('date');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = ['all', 'meat', 'vegetables', 'snacks', 'drinks', 'fruits', 'fish', 'seasonings'];

  const getCategoryName = (cat: string) => {
    const names: { [key: string]: string } = {
      all: 'All Categories',
      meat: 'Meat',
      vegetables: 'Vegetables',
      snacks: 'Snacks',
      drinks: 'Drinks',
      fruits: 'Fruits',
      fish: 'Fish',
      seasonings: 'Seasonings'
    };
    return names[cat] || cat;
  };

  // Filter and sort history
  let processedHistory = [...history];
  
  if (filterCategory !== 'all') {
    processedHistory = processedHistory.filter(entry => entry.category === filterCategory);
  }

  if (sortBy === 'date') {
    processedHistory.sort((a, b) => b.timestamp - a.timestamp);
  } else {
    processedHistory.sort((a, b) => {
      if (a.category === b.category) {
        return b.timestamp - a.timestamp;
      }
      return a.category.localeCompare(b.category);
    });
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case 'added':
        return 'from-green-100 to-emerald-100';
      case 'removed':
        return 'from-red-100 to-pink-100';
      case 'purchased':
        return 'from-blue-100 to-cyan-100';
      default:
        return 'from-gray-100 to-slate-100';
    }
  };

  const getActionText = (entry: HistoryEntry) => {
    switch (entry.action) {
      case 'added':
        return `${entry.icon} ${entry.itemName} added to ${getCategoryName(entry.category)}`;
      case 'removed':
        return `${entry.icon} ${entry.itemName} removed from ${getCategoryName(entry.category)}`;
      case 'purchased':
        return `${entry.icon} ${entry.itemName} purchased`;
      default:
        return `${entry.icon} ${entry.itemName}`;
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'added':
        return '➕';
      case 'removed':
        return '➖';
      case 'purchased':
        return '✅';
      default:
        return '📝';
    }
  };

  return (
    <div className="h-full bg-gradient-to-br from-cyan-50 via-blue-50 to-purple-50 flex flex-col relative overflow-hidden">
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

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1">
            <h1 className="text-gray-900 text-2xl mb-1">History 📜</h1>
            <p className="text-gray-600 text-sm">{processedHistory.length} activities logged</p>
          </div>
          
          {/* Animated Clock */}
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 0],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 2
            }}
          >
            <Clock className="w-8 h-8 text-cyan-500" />
          </motion.div>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="flex-1">
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="h-10 rounded-xl bg-gray-100 border-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {getCategoryName(cat)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex-1">
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'date' | 'category')}>
              <SelectTrigger className="h-10 rounded-xl bg-gray-100 border-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Sort by Date</SelectItem>
                <SelectItem value="category">Sort by Category</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-24">
        {processedHistory.length > 0 ? (
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-200 via-blue-200 to-purple-200"></div>

            <div className="space-y-4">
              <AnimatePresence>
                {processedHistory.map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="relative pl-12"
                  >
                    {/* Timeline Dot */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.05 + 0.2 }}
                      className="absolute left-3.5 top-4 w-5 h-5 bg-white border-4 border-cyan-400 rounded-full shadow-lg"
                    />

                    {/* Entry Card */}
                    <div className={`bg-gradient-to-br ${getActionColor(entry.action)} rounded-2xl p-4 shadow-md`}>
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
                          {entry.icon}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{getActionIcon(entry.action)}</span>
                            <h3 className="text-gray-900 text-sm">
                              {getActionText(entry)}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <span>{entry.date}</span>
                            <span>•</span>
                            <span>{entry.time}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">📜</div>
            <h3 className="text-gray-700 mb-2">No history yet</h3>
            <p className="text-gray-500 text-sm">
              Your activity log will appear here
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab="history"
        onNavigateToHome={onBack}
        onNavigateToInventory={onNavigateToInventory}
        onNavigateToShoppingList={onNavigateToShoppingList}
        onNavigateToHistory={() => {}}
        onNavigateToSettings={onNavigateToSettings}
      />
    </div>
  );
}
