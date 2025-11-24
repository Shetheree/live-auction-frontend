import { useState } from "react";

function useAuction() {
  const [items, setItems] = useState([
    { id: 1, name: "Antique Vase", currentBid: 100 },
    { id: 2, name: "Painting", currentBid: 250 },
    { id: 3, name: "Vintage Watch", currentBid: 500 },
  ]);

  const placeBid = (id, amount) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, currentBid: item.currentBid + amount } : item
      )
    );
  };

  return { items, placeBid };
}

export default useAuction;
