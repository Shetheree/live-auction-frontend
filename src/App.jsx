import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Header from './components/Header';
import AuctionList from './components/AuctionList';
import AuctionRoom from './components/AuctionRoom';
import CreateAuction from './components/CreateAuction';
import UserDashboard from './components/UserDashboard';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('list'); // 'list', 'room', or 'dashboard'
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    // Check if user is already logged in (using sessionStorage for tab isolation)
    const savedUser = sessionStorage.getItem('user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Error parsing saved user:', e);
        sessionStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setCurrentView('list');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    setCurrentUser(null);
    setCurrentView('list');
    setSelectedAuction(null);
  };

  const handleSelectAuction = (auction) => {
    setSelectedAuction(auction);
    setCurrentView('room');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedAuction(null);
  };

  const handleCreateAuction = () => {
    setShowCreateModal(true);
  };

  const handleAuctionCreated = (auction) => {
    setShowCreateModal(false);
    // Optionally navigate to the created auction
    setSelectedAuction(auction);
    setCurrentView('room');
  };

  // Show login if no user
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Header 
        currentUser={currentUser} 
        onLogout={handleLogout}
        onDashboardClick={() => setCurrentView('dashboard')}
      />
      <main className="app-main">
        {currentView === 'list' && (
          <AuctionList
            onSelectAuction={handleSelectAuction}
            onCreateAuction={handleCreateAuction}
            currentUser={currentUser}
            onViewDashboard={() => setCurrentView('dashboard')}
          />
        )}
        {currentView === 'dashboard' && (
          <UserDashboard
            currentUser={currentUser}
            onSelectAuction={handleSelectAuction}
            onBack={() => setCurrentView('list')}
          />
        )}
        {currentView === 'room' && selectedAuction && (
          <AuctionRoom
            auctionId={selectedAuction.id}
            currentUser={currentUser}
            onBack={handleBackToList}
          />
        )}
      </main>
      {showCreateModal && (
        <CreateAuction
          currentUser={currentUser}
          onClose={() => setShowCreateModal(false)}
          onAuctionCreated={handleAuctionCreated}
        />
      )}
    </div>
  );
}

export default App;
