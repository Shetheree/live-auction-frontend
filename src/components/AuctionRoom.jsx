import React, { useEffect, useState, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getAuction, getBids, placeBid, startAuction, endAuction } from '../utils/api';
import { getWsUrl } from '../utils/config';
import CountdownTimer from './CountdownTimer';
import './AuctionRoom.css';

function AuctionRoom({ auctionId, currentUser, onBack }) {
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  const [stompClient, setStompClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const bidsEndRef = useRef(null);

  useEffect(() => {
    const refreshData = async () => {
      try {
        const [auctionData, bidsData] = await Promise.all([
          getAuction(auctionId),
          getBids(auctionId),
        ]);
        setAuction(auctionData);
        setBids(bidsData.reverse());
        setLoading(false);
        setLastRefresh(new Date());
      } catch (err) {
        console.error('Error loading auction:', err);
        setLoading(false);
      }
    };

    refreshData();
    // Auto-refresh every 3 seconds (WebSocket handles real-time updates for live auctions)
    const interval = setInterval(refreshData, 3000);
    return () => {
      clearInterval(interval);
    };
  }, [auctionId]);

  useEffect(() => {
    return () => {
      if (stompClient) {
        stompClient.deactivate();
      }
    };
  }, [stompClient]);

  useEffect(() => {
    if (auction && auction.isLive) {
      connectWebSocket();
    }
  }, [auction?.isLive]);

  useEffect(() => {
    scrollToBottom();
  }, [bids]);

  const loadAuctionData = async () => {
    try {
      const [auctionData, bidsData] = await Promise.all([
        getAuction(auctionId),
        getBids(auctionId),
      ]);
      setAuction(auctionData);
      setBids(bidsData.reverse());
      setLoading(false);
    } catch (err) {
      console.error('Error loading auction:', err);
      setLoading(false);
    }
  };

  const connectWebSocket = () => {
    const socket = new SockJS(getWsUrl());
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        client.subscribe(`/topic/auction/${auctionId}`, (message) => {
          const data = JSON.parse(message.body);
          handleWebSocketMessage(data);
        });

        // Join the auction room
        client.publish({
          destination: `/app/join`,
          body: JSON.stringify({ auctionId }),
        });
      },
    });

    client.activate();
    setStompClient(client);
  };

  const handleWebSocketMessage = (data) => {
    if (data.type === 'bid_update') {
      setAuction((prev) => ({
        ...prev,
        currentPrice: data.currentPrice,
        currentBidder: data.currentBidder,
      }));

      // Add new bid to list
      const newBid = {
        id: Date.now().toString(),
        bidderUsername: data.bidderUsername,
        amount: data.currentPrice,
        timestamp: data.timestamp,
      };
      setBids((prev) => [newBid, ...prev]);
    } else if (data.type === 'auction_state') {
      setAuction(data.auction);
    }
  };

  const handlePlaceBid = async () => {
    const amount = parseFloat(bidAmount);
    if (!amount || amount <= auction.currentPrice) {
      alert(`Bid must be higher than current price: $${auction.currentPrice.toFixed(2)}`);
      return;
    }

    try {
      if (stompClient && stompClient.connected) {
        // Send via WebSocket for real-time
        stompClient.publish({
          destination: `/app/bid`,
          body: JSON.stringify({
            auctionId: auction.id,
            bidderUsername: currentUser.username,
            amount: amount,
          }),
        });
      } else {
        // Fallback to REST API
        await placeBid(auction.id, {
          bidderUsername: currentUser.username,
          amount: amount,
        });
        loadAuctionData();
      }
      setBidAmount('');
    } catch (err) {
      alert('Error placing bid: ' + (err.message || 'Unknown error'));
    }
  };

  const handleStartAuction = async () => {
    try {
      await startAuction(auction.id);
      loadAuctionData();
      connectWebSocket();
    } catch (err) {
      alert('Error starting auction');
    }
  };

  const handleEndAuction = async () => {
    try {
      await endAuction(auction.id);
      loadAuctionData();
      if (stompClient) {
        stompClient.deactivate();
      }
    } catch (err) {
      alert('Error ending auction');
    }
  };

  const scrollToBottom = () => {
    bidsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return <div className="loading">Loading auction...</div>;
  }

  if (!auction) {
    return <div className="error">Auction not found</div>;
  }

  const isOwner = auction.createdBy === currentUser.username;
  const canBid = auction.isLive && auction.createdBy !== currentUser.username;

  return (
    <div className="auction-room">
      <button className="back-button" onClick={onBack}>
        ← Back to Auctions
      </button>

      <div className="auction-room-header">
        <div>
          <h1>{auction.title}</h1>
          <p className="auction-description">{auction.description}</p>
          <span className="refresh-indicator">
            {auction.isLive && stompClient?.connected 
              ? '🟢 Real-time updates active' 
              : `Auto-refreshing every 3 seconds • Last updated: ${lastRefresh.toLocaleTimeString()}`}
          </span>
        </div>
        {auction.isLive && <div className="live-indicator">🔴 LIVE</div>}
      </div>

      <div className="auction-room-content">
        <div className="auction-main">
          <div className="price-section">
            <div className="current-price">
              <span className="price-label">Current Price</span>
              <span className="price-value">${auction.currentPrice.toFixed(2)}</span>
            </div>
            {auction.currentBidder && (
              <div className="current-bidder">
                Highest Bidder: <strong>{auction.currentBidder}</strong>
              </div>
            )}

            {auction.isLive && auction.endTime && (
              <CountdownTimer 
                endTime={auction.endTime} 
                onExpire={() => {
                  if (isOwner) {
                    handleEndAuction();
                  }
                }}
              />
            )}

            {isOwner && (
              <div className="owner-controls">
                {!auction.isLive ? (
                  <button className="start-btn" onClick={handleStartAuction}>
                    Start Live Auction
                  </button>
                ) : (
                  <button className="end-btn" onClick={handleEndAuction}>
                    End Auction
                  </button>
                )}
              </div>
            )}

            {canBid && (
              <div className="bid-section">
                <div className="bid-suggestions">
                  <span className="suggestions-label">Quick bid:</span>
                  {[1, 5, 10, 25, 50].map((increment) => {
                    const suggestedBid = auction.currentPrice + increment;
                    return (
                      <button
                        key={increment}
                        className="suggestion-btn"
                        onClick={() => setBidAmount(suggestedBid.toFixed(2))}
                      >
                        +${increment} (${suggestedBid.toFixed(2)})
                      </button>
                    );
                  })}
                </div>
                <div className="bid-input-group">
                  <input
                    type="number"
                    placeholder={`Min: $${(auction.currentPrice + 0.01).toFixed(2)}`}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={auction.currentPrice + 0.01}
                    step="0.01"
                  />
                  <button onClick={handlePlaceBid} className="bid-button">
                    Place Bid
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bids-section">
            <h3>Bid History</h3>
            <div className="bids-list">
              {bids.length === 0 ? (
                <div className="no-bids">No bids yet</div>
              ) : (
                bids.map((bid) => (
                  <div
                    key={bid.id}
                    className={`bid-item ${
                      bid.bidderUsername === currentUser.username ? 'my-bid' : ''
                    }`}
                  >
                    <div className="bid-info">
                      <span className="bidder">{bid.bidderUsername}</span>
                      <span className="bid-amount">${bid.amount.toFixed(2)}</span>
                    </div>
                    <span className="bid-time">
                      {new Date(bid.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
              <div ref={bidsEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuctionRoom;

