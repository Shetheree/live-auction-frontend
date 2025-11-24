import React, { useEffect, useState } from 'react';
import { getAllAuctions, getBids } from '../utils/api';
import './UserDashboard.css';

function UserDashboard({ currentUser, onSelectAuction, onBack }) {
  const [myAuctions, setMyAuctions] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('auctions'); // 'auctions' or 'bids'

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [currentUser]);

  const loadDashboardData = async () => {
    if (!currentUser || !currentUser.username) {
      setLoading(false);
      return;
    }

    try {
      const allAuctions = await getAllAuctions();
      const myCreatedAuctions = allAuctions.filter(
        (auction) => auction && auction.createdBy === currentUser.username
      );

      // Get all bids for user
      const allBidsPromises = allAuctions.map(async (auction) => {
        if (!auction || !auction.id) return [];
        try {
          const bids = await getBids(auction.id);
          if (!Array.isArray(bids)) return [];
          const userBids = bids.filter((bid) => bid && bid.bidderUsername === currentUser.username);
          return userBids.map((bid) => ({ ...bid, auction }));
        } catch (err) {
          console.error(`Error loading bids for auction ${auction.id}:`, err);
          return [];
        }
      });

      const allUserBids = (await Promise.all(allBidsPromises)).flat();
      allUserBids.sort((a, b) => {
        const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return timeB - timeA;
      });

      setMyAuctions(myCreatedAuctions);
      setMyBids(allUserBids);
      setLoading(false);
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="user-dashboard">
      {onBack && (
        <button className="back-button" onClick={onBack}>
          ← Back to Auctions
        </button>
      )}
      <div className="dashboard-header">
        <h2>My Dashboard</h2>
        <div className="dashboard-tabs">
          <button
            className={activeTab === 'auctions' ? 'active' : ''}
            onClick={() => setActiveTab('auctions')}
          >
            My Auctions ({myAuctions.length})
          </button>
          <button
            className={activeTab === 'bids' ? 'active' : ''}
            onClick={() => setActiveTab('bids')}
          >
            My Bids ({myBids.length})
          </button>
        </div>
      </div>

      {activeTab === 'auctions' && (
        <div className="dashboard-content">
          {myAuctions.length === 0 ? (
            <div className="empty-state">
              <p>You haven't created any auctions yet.</p>
              <p className="hint">Click "Create Auction" to get started!</p>
            </div>
          ) : (
            <div className="auction-grid">
              {myAuctions.map((auction) => (
                <div
                  key={auction.id || Math.random()}
                  className={`auction-card ${auction.isLive ? 'live' : ''}`}
                  onClick={() => onSelectAuction && onSelectAuction(auction)}
                >
                  <div className="auction-status">
                    {auction.isLive ? (
                      <span className="live-badge">🔴 LIVE</span>
                    ) : (
                      <span className="status-badge">{auction.status || 'UPCOMING'}</span>
                    )}
                  </div>
                  <h3>{auction.title || 'Untitled Auction'}</h3>
                  <p className="auction-description">{auction.description || 'No description'}</p>
                  <div className="auction-info">
                    <div className="price-info">
                      <span className="label">Current Price:</span>
                      <span className="price">${(auction.currentPrice || 0).toFixed(2)}</span>
                    </div>
                    {auction.currentBidder && (
                      <div className="bidder-info">
                        <span className="label">Highest Bidder:</span>
                        <span>{auction.currentBidder}</span>
                      </div>
                    )}
                    <div className="bid-count">
                      <span className="label">Total Bids:</span>
                      <span>{auction.bidCount || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'bids' && (
        <div className="dashboard-content">
          {myBids.length === 0 ? (
            <div className="empty-state">
              <p>You haven't placed any bids yet.</p>
              <p className="hint">Browse auctions and start bidding!</p>
            </div>
          ) : (
            <div className="bids-list">
              {myBids.map((bidData, index) => {
                if (!bidData || !bidData.auction) return null;
                return (
                  <div
                    key={`${bidData.auction?.id || 'bid'}-${bidData.id || index}-${index}`}
                    className="bid-card"
                    onClick={() => onSelectAuction && onSelectAuction(bidData.auction)}
                  >
                    <div className="bid-card-header">
                      <h3>{bidData.auction.title || 'Unknown Auction'}</h3>
                      <span className={`bid-status ${bidData.auction.currentBidder === currentUser.username ? 'winning' : 'outbid'}`}>
                        {bidData.auction.currentBidder === currentUser.username ? '🏆 Winning' : '❌ Outbid'}
                      </span>
                    </div>
                    <div className="bid-card-details">
                      <div className="bid-amount-section">
                        <span className="label">Your Bid:</span>
                        <span className="amount">${(bidData.amount || 0).toFixed(2)}</span>
                      </div>
                      <div className="current-price-section">
                        <span className="label">Current Price:</span>
                        <span className="price">${(bidData.auction.currentPrice || 0).toFixed(2)}</span>
                      </div>
                      <div className="bid-time">
                        <span className="label">Bid Placed:</span>
                        <span>{bidData.timestamp ? new Date(bidData.timestamp).toLocaleString() : 'Unknown'}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default UserDashboard;

