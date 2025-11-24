import React, { useState, useEffect, useRef } from "react";
import './AuctionItem.css';

function AuctionItem({ item, placeBid }) {
  const [currentBid, setCurrentBid] = useState(item.currentBid);
  const [timeLeft, setTimeLeft] = useState(60); // 60s for this item
  const [ended, setEnded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    // Start timer once on mount
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current); // cleanup on unmount
  }, []); // empty dependency → runs once per component

  const handleBid = () => {
    if (!ended) {
      setCurrentBid(prev => prev + 10);
      placeBid(item.id, 10);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className={`card ${ended ? 'ended' : ''}`}>
      <h2>{item.name}</h2>
      <p>Current Bid: ${currentBid}</p>
      <p>Time Left: {formatTime(timeLeft)}</p>
      <button className="bid-btn" onClick={handleBid} disabled={ended}>
        {ended ? "Auction Ended" : "Place Bid"}
      </button>
    </div>
  );
}

export default AuctionItem;
