import React from "react";
import Header from "../components/Header.jsx";
import AuctionItem from "../components/AuctionItem.jsx";
import useAuction from "../hooks/useAuction.js";

function Home() {
  const { items, placeBid } = useAuction();

  return (
    <div className="container">
      <Header />
      <main className="main-content">
        {items.map(item => (
          <AuctionItem key={item.id} item={item} placeBid={placeBid} />
        ))}
      </main>
    </div>
  );
}

export default Home;
