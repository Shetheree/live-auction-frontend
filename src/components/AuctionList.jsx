import React, { useEffect, useState } from 'react';
import { getAllAuctions, getLiveAuctions } from '../utils/api';
import './AuctionList.css';

function AuctionList({ onSelectAuction, onCreateAuction, currentUser }) {
  const [auctions, setAuctions] = useState([]);
  const [filteredAuctions, setFilteredAuctions] = useState([]);
  const [showLiveOnly, setShowLiveOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // newest, price-low, price-high
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    loadAuctions();
    const interval = setInterval(() => {
      loadAuctions();
      setLastRefresh(new Date());
    }, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, [showLiveOnly]);

  const loadAuctions = async () => {
    try {
      const data = showLiveOnly ? await getLiveAuctions() : await getAllAuctions();
      setAuctions(data);
      filterAndSortAuctions(data);
      setLoading(false);
    } catch (err) {
      console.error('Error loading auctions:', err);
      setLoading(false);
    }
  };

  const filterAndSortAuctions = (auctionList) => {
    let filtered = [...auctionList];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (auction) =>
          auction.title.toLowerCase().includes(query) ||
          auction.description.toLowerCase().includes(query) ||
          auction.createdBy.toLowerCase().includes(query)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.currentPrice - b.currentPrice;
        case 'price-high':
          return b.currentPrice - a.currentPrice;
        case 'newest':
        default:
          return new Date(b.startTime || 0) - new Date(a.startTime || 0);
      }
    });

    setFilteredAuctions(filtered);
  };

  useEffect(() => {
    filterAndSortAuctions(auctions);
  }, [searchQuery, sortBy, auctions]);

  return (
    <div className="auction-list-container">
      <div className="auction-list-header">
        <div>
          <h2>Auctions</h2>
          <span className="refresh-indicator">
            Auto-refreshing every 3 seconds • Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
        </div>
        <div className="auction-list-controls">
          <button
            className={showLiveOnly ? 'active' : ''}
            onClick={() => setShowLiveOnly(!showLiveOnly)}
          >
            {showLiveOnly ? 'All Auctions' : 'Live Only'}
          </button>
          <button className="create-btn" onClick={onCreateAuction}>
            Create Auction
          </button>
        </div>
      </div>

      <div className="search-and-filter">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search auctions by title, description, or creator..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="sort-controls">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading auctions...</div>
      ) : filteredAuctions.length === 0 ? (
        <div className="no-auctions">
          {searchQuery ? `No auctions found matching "${searchQuery}"` : 'No auctions found'}
        </div>
      ) : (
        <div className="auction-grid">
          {filteredAuctions.map((auction) => (
            <div
              key={auction.id}
              className={`auction-card ${auction.isLive ? 'live' : ''}`}
              onClick={() => onSelectAuction(auction)}
            >
              <div className="auction-status">
                {auction.isLive ? (
                  <span className="live-badge">🔴 LIVE</span>
                ) : (
                  <span className="status-badge">{auction.status}</span>
                )}
              </div>
              <h3>{auction.title}</h3>
              <p className="auction-description">{auction.description}</p>
              <div className="auction-info">
                <div className="price-info">
                  <span className="label">Current Price:</span>
                  <span className="price">${auction.currentPrice.toFixed(2)}</span>
                </div>
                {auction.currentBidder && (
                  <div className="bidder-info">
                    <span className="label">Highest Bidder:</span>
                    <span>{auction.currentBidder}</span>
                  </div>
                )}
                <div className="creator-info">
                  <span className="label">Created by:</span>
                  <span>{auction.createdBy}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AuctionList;

