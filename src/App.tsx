import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { WelcomeAnimation } from './components/WelcomeAnimation';
import { Dashboard } from './components/Dashboard';
import { InventoryPage, InventoryItem } from './components/InventoryPage';
import { ShoppingListPage, ShoppingListItem } from './components/ShoppingListPage';
import { HistoryPage, HistoryEntry } from './components/HistoryPage';
import { SettingsPage } from './components/SettingsPage';
import { db, supabase } from './lib/supabase';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'login' | 'welcome' | 'dashboard' | 'inventory' | 'shopping' | 'history' | 'settings'>('dashboard');
  const [userName, setUserName] = useState('Ivana');
  const [userEmail, setUserEmail] = useState('ivana@fridgelist.com');
  const [userAvatar, setUserAvatar] = useState('🧊');
  const [userId] = useState('00000000-0000-0000-0000-000000000001'); // Demo user UUID

  // Shared inventory state
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [shoppingListItems, setShoppingListItems] = useState<ShoppingListItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from Supabase on mount
  useEffect(() => {
    loadAllData();
  }, []);

  // Set up real-time listeners for database changes
  useEffect(() => {
    // Listen for inventory changes
    const inventorySubscription = supabase
      .channel('inventory-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_items', filter: `user_id=eq.${userId}` }, () => {
        loadAllData();
      })
      .subscribe();

    // Listen for shopping list changes
    const shoppingSubscription = supabase
      .channel('shopping-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shopping_list', filter: `user_id=eq.${userId}` }, () => {
        loadAllData();
      })
      .subscribe();

    // Listen for history changes
    const historySubscription = supabase
      .channel('history-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'history', filter: `user_id=eq.${userId}` }, () => {
        loadAllData();
      })
      .subscribe();

    // Cleanup subscriptions on unmount
    return () => {
      inventorySubscription.unsubscribe();
      shoppingSubscription.unsubscribe();
      historySubscription.unsubscribe();
    };
  }, [userId]);

  const loadAllData = async () => {
    try {
      setIsLoading(true);

      // Load inventory items
      const inventoryData = await db.getInventoryItems(userId);
      const formattedInventory = inventoryData.map((item: any) => ({
        id: item.id,
        name: item.name,
        icon: item.icon,
        category: item.category,
        addedDate: item.added_date,
        addedTime: item.added_time
      }));
      setInventoryItems(formattedInventory);
      setTotalItems(formattedInventory.length);

      // Load shopping list
      const shoppingData = await db.getShoppingListItems(userId);
      const formattedShopping = shoppingData.map((item: any) => ({
        id: item.id,
        name: item.name,
        icon: item.icon,
        dateAdded: item.date_added
      }));
      setShoppingListItems(formattedShopping);

      // Load history
      const historyData = await db.getHistory(userId);
      const formattedHistory = historyData.map((entry: any) => ({
        id: entry.id,
        action: entry.action,
        itemName: entry.item_name,
        icon: entry.icon,
        category: entry.category,
        date: entry.date,
        time: entry.time,
        timestamp: entry.timestamp
      }));
      setHistory(formattedHistory);

      // Load suggestions
      const suggestionsData = await db.getSuggestions(userId);
      setSuggestions(suggestionsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (name: string) => {
    setUserName(name);
    setCurrentScreen('welcome');
  };

  const handleWelcomeComplete = () => {
    setCurrentScreen('dashboard');
  };

  const handleNavigateToInventory = () => {
    setCurrentScreen('inventory');
  };

  const handleNavigateToShoppingList = () => {
    setCurrentScreen('shopping');
  };

  const handleNavigateToHistory = () => {
    setCurrentScreen('history');
  };

  const handleNavigateToSettings = () => {
    setCurrentScreen('settings');
  };

  const handleNavigateToDashboard = () => {
    setCurrentScreen('dashboard');
  };

  const handleUseItem = async (item: InventoryItem) => {
    try {
      // Remove from inventory
      await db.removeInventoryItem(item.id);
      setInventoryItems(prev => prev.filter(i => i.id !== item.id));
      setTotalItems(prev => prev - 1);

      // Add to history
      const historyEntry = {
        action: 'removed' as const,
        item_name: item.name,
        icon: item.icon,
        category: item.category,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        timestamp: Date.now()
      };
      const savedHistory = await db.addHistoryEntry(userId, historyEntry);

      setHistory(prev => [{
        id: savedHistory.id,
        action: savedHistory.action,
        itemName: savedHistory.item_name,
        icon: savedHistory.icon,
        category: savedHistory.category,
        date: savedHistory.date,
        time: savedHistory.time,
        timestamp: savedHistory.timestamp
      }, ...prev]);

      // Add to suggestions and save to Supabase
      const savedSuggestion = await db.addSuggestion(userId, {
        message: `Looks like you used ${item.name}! Would you like to add it to your Shopping List?`,
        icon: item.icon
      });

      setSuggestions(prev => [{
        id: savedSuggestion.id,
        itemName: item.name,
        icon: savedSuggestion.icon,
        message: savedSuggestion.message,
        action: 'used',
        originalItem: item
      }, ...prev].slice(0, 5));
    } catch (error) {
      console.error('Error using item:', error);
    }
  };

  const handleRemoveItem = async (item: InventoryItem) => {
    try {
      // Remove from inventory
      await db.removeInventoryItem(item.id);
      setInventoryItems(prev => prev.filter(i => i.id !== item.id));
      setTotalItems(prev => prev - 1);

      // Add to history
      const historyEntry = {
        action: 'removed' as const,
        item_name: item.name,
        icon: item.icon,
        category: item.category,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        timestamp: Date.now()
      };
      const savedHistory = await db.addHistoryEntry(userId, historyEntry);

      setHistory(prev => [{
        id: savedHistory.id,
        action: savedHistory.action,
        itemName: savedHistory.item_name,
        icon: savedHistory.icon,
        category: savedHistory.category,
        date: savedHistory.date,
        time: savedHistory.time,
        timestamp: savedHistory.timestamp
      }, ...prev]);

      // Add to suggestions and save to Supabase
      const savedSuggestion = await db.addSuggestion(userId, {
        message: `You removed ${item.name}. Don't forget to restock if needed!`,
        icon: item.icon
      });

      setSuggestions(prev => [{
        id: savedSuggestion.id,
        itemName: item.name,
        icon: savedSuggestion.icon,
        message: savedSuggestion.message,
        action: 'removed',
        originalItem: item
      }, ...prev].slice(0, 5));
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const handleAddItem = async (item: InventoryItem) => {
    try {
      // Add to inventory
      const savedItem = await db.addInventoryItem(userId, {
        name: item.name,
        icon: item.icon,
        category: item.category,
        added_date: item.addedDate,
        added_time: item.addedTime
      });

      setInventoryItems(prev => [{
        id: savedItem.id,
        name: savedItem.name,
        icon: savedItem.icon,
        category: savedItem.category,
        addedDate: savedItem.added_date,
        addedTime: savedItem.added_time
      }, ...prev]);
      setTotalItems(prev => prev + 1);

      // Add to history
      const historyEntry = {
        action: 'added' as const,
        item_name: item.name,
        icon: item.icon,
        category: item.category,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        timestamp: Date.now()
      };
      const savedHistory = await db.addHistoryEntry(userId, historyEntry);

      setHistory(prev => [{
        id: savedHistory.id,
        action: savedHistory.action,
        itemName: savedHistory.item_name,
        icon: savedHistory.icon,
        category: savedHistory.category,
        date: savedHistory.date,
        time: savedHistory.time,
        timestamp: savedHistory.timestamp
      }, ...prev]);

      // Don't show suggestions for newly added items - only for used/removed items
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const handleAddToShoppingList = async (suggestionId: string) => {
    try {
      const suggestion = suggestions.find(s => s.id === suggestionId);
      if (suggestion && suggestion.originalItem) {
        const savedItem = await db.addShoppingListItem(userId, {
          name: suggestion.itemName,
          icon: suggestion.icon,
          date_added: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        });

        setShoppingListItems(prev => [{
          id: savedItem.id,
          name: savedItem.name,
          icon: savedItem.icon,
          dateAdded: savedItem.date_added
        }, ...prev]);
      }

      // Delete suggestion from Supabase
      await db.deleteSuggestion(suggestionId);
      setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
    } catch (error) {
      console.error('Error adding to shopping list from suggestion:', error);
    }
  };

  const handleDismissSuggestion = async (suggestionId: string) => {
    try {
      // Dismiss suggestion in Supabase
      await db.dismissSuggestion(suggestionId);
      setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
    } catch (error) {
      console.error('Error dismissing suggestion:', error);
    }
  };

  const handleAddToShoppingListDirect = async (itemName: string, icon: string) => {
    try {
      const savedItem = await db.addShoppingListItem(userId, {
        name: itemName,
        icon: icon,
        date_added: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      });

      setShoppingListItems(prev => [{
        id: savedItem.id,
        name: savedItem.name,
        icon: savedItem.icon,
        dateAdded: savedItem.date_added
      }, ...prev]);
    } catch (error) {
      console.error('Error adding to shopping list:', error);
    }
  };

  const handlePurchasedShoppingItem = async (item: ShoppingListItem) => {
    try {
      // Remove from shopping list
      await db.removeShoppingListItem(item.id);
      setShoppingListItems(prev => prev.filter(i => i.id !== item.id));

      // Add to history
      const historyEntry = {
        action: 'purchased' as const,
        item_name: item.name,
        icon: item.icon,
        category: 'snacks',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        timestamp: Date.now()
      };
      const savedHistory = await db.addHistoryEntry(userId, historyEntry);

      setHistory(prev => [{
        id: savedHistory.id,
        action: savedHistory.action,
        itemName: savedHistory.item_name,
        icon: savedHistory.icon,
        category: savedHistory.category,
        date: savedHistory.date,
        time: savedHistory.time,
        timestamp: savedHistory.timestamp
      }, ...prev]);

      // Add back to inventory
      const savedItem = await db.addInventoryItem(userId, {
        name: item.name,
        icon: item.icon,
        category: 'snacks',
        added_date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        added_time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      });

      setInventoryItems(prev => [{
        id: savedItem.id,
        name: savedItem.name,
        icon: savedItem.icon,
        category: savedItem.category,
        addedDate: savedItem.added_date,
        addedTime: savedItem.added_time
      }, ...prev]);
      setTotalItems(prev => prev + 1);
    } catch (error) {
      console.error('Error purchasing item:', error);
    }
  };

  const handleDeleteShoppingItem = async (item: ShoppingListItem) => {
    try {
      await db.removeShoppingListItem(item.id);
      setShoppingListItems(prev => prev.filter(i => i.id !== item.id));
    } catch (error) {
      console.error('Error deleting shopping item:', error);
    }
  };

  const handleUpdateProfile = (name: string, avatar: string) => {
    setUserName(name);
    setUserAvatar(avatar);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="h-screen overflow-hidden">
          {currentScreen === 'login' && <LoginScreen onLogin={handleLogin} />}
          {currentScreen === 'welcome' && (
            <WelcomeAnimation userName={userName} onComplete={handleWelcomeComplete} />
          )}
          {currentScreen === 'dashboard' && (
            <Dashboard
              userName={userName}
              inventoryItems={inventoryItems}
              totalItems={totalItems}
              suggestions={suggestions}
              onUseItem={handleUseItem}
              onRemoveItem={handleRemoveItem}
              onAddItem={handleAddItem}
              onAddToShoppingList={handleAddToShoppingList}
              onDismissSuggestion={handleDismissSuggestion}
              onNavigateToInventory={handleNavigateToInventory}
              onNavigateToShoppingList={handleNavigateToShoppingList}
              onNavigateToHistory={handleNavigateToHistory}
              onNavigateToSettings={handleNavigateToSettings}
            />
          )}
          {currentScreen === 'inventory' && (
            <InventoryPage
              userName={userName}
              items={inventoryItems}
              onUseItem={handleUseItem}
              onRemoveItem={handleRemoveItem}
              onAddItem={handleAddItem}
              onBack={handleNavigateToDashboard}
              onNavigateToShoppingList={handleNavigateToShoppingList}
              onNavigateToHistory={handleNavigateToHistory}
              onNavigateToSettings={handleNavigateToSettings}
            />
          )}
          {currentScreen === 'shopping' && (
            <ShoppingListPage
              userName={userName}
              items={shoppingListItems}
              onPurchased={handlePurchasedShoppingItem}
              onDelete={handleDeleteShoppingItem}
              onAddToList={handleAddToShoppingListDirect}
              onBack={handleNavigateToDashboard}
              onNavigateToInventory={handleNavigateToInventory}
              onNavigateToHistory={handleNavigateToHistory}
              onNavigateToSettings={handleNavigateToSettings}
            />
          )}
          {currentScreen === 'history' && (
            <HistoryPage
              userName={userName}
              history={history}
              onBack={handleNavigateToDashboard}
              onNavigateToInventory={handleNavigateToInventory}
              onNavigateToShoppingList={handleNavigateToShoppingList}
              onNavigateToSettings={handleNavigateToSettings}
            />
          )}
          {currentScreen === 'settings' && (
            <SettingsPage
              userName={userName}
              userEmail={userEmail}
              userAvatar={userAvatar}
              onBack={handleNavigateToDashboard}
              onUpdateProfile={handleUpdateProfile}
              onNavigateToInventory={handleNavigateToInventory}
              onNavigateToShoppingList={handleNavigateToShoppingList}
              onNavigateToHistory={handleNavigateToHistory}
            />
          )}
        </div>
    </div>
  );
}
