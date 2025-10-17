import { Home, Package, ShoppingCart, Clock, Settings } from 'lucide-react';

interface BottomNavigationProps {
  activeTab: string;
  onNavigateToHome: () => void;
  onNavigateToInventory: () => void;
  onNavigateToShoppingList: () => void;
  onNavigateToHistory: () => void;
  onNavigateToSettings: () => void;
}

export function BottomNavigation({
  activeTab,
  onNavigateToHome,
  onNavigateToInventory,
  onNavigateToShoppingList,
  onNavigateToHistory,
  onNavigateToSettings
}: BottomNavigationProps) {
  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 safe-area-inset-bottom z-40">
      <div className="flex items-center justify-around">
        <button
          onClick={onNavigateToHome}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-cyan-500' : 'text-gray-400'}`}
        >
          <Home className="w-6 h-6" />
          <span className="text-xs">Home</span>
        </button>
        <button
          onClick={onNavigateToInventory}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'inventory' ? 'text-cyan-500' : 'text-gray-400'}`}
        >
          <Package className="w-6 h-6" />
          <span className="text-xs">Inventory</span>
        </button>
        <button
          onClick={onNavigateToShoppingList}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'shopping' ? 'text-cyan-500' : 'text-gray-400'}`}
        >
          <ShoppingCart className="w-6 h-6" />
          <span className="text-xs">Shopping List</span>
        </button>
        <button
          onClick={onNavigateToHistory}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-cyan-500' : 'text-gray-400'}`}
        >
          <Clock className="w-6 h-6" />
          <span className="text-xs">History</span>
        </button>
        <button
          onClick={onNavigateToSettings}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'settings' ? 'text-cyan-500' : 'text-gray-400'}`}
        >
          <Settings className="w-6 h-6" />
          <span className="text-xs">Settings</span>
        </button>
      </div>
    </div>
  );
}
