const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Authentication
export const register = async (userData) => {
  const res = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return await res.json();
};

export const login = async (username, password) => {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return await res.json();
};

// Auctions
export const getAllAuctions = async () => {
  const res = await fetch(`${API_BASE_URL}/auctions`);
  return await res.json();
};

export const getLiveAuctions = async () => {
  const res = await fetch(`${API_BASE_URL}/auctions/live`);
  return await res.json();
};

export const getAuction = async (id) => {
  const res = await fetch(`${API_BASE_URL}/auctions/${id}`);
  return await res.json();
};

export const createAuction = async (auctionData) => {
  const res = await fetch(`${API_BASE_URL}/auctions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(auctionData),
  });
  return await res.json();
};

export const startAuction = async (id) => {
  const res = await fetch(`${API_BASE_URL}/auctions/${id}/start`, {
    method: 'POST',
  });
  return await res.json();
};

export const endAuction = async (id) => {
  const res = await fetch(`${API_BASE_URL}/auctions/${id}/end`, {
    method: 'POST',
  });
  return await res.json();
};

// Bids
export const getBids = async (auctionId) => {
  const res = await fetch(`${API_BASE_URL}/auctions/${auctionId}/bids`);
  return await res.json();
};

export const placeBid = async (auctionId, bidData) => {
  const res = await fetch(`${API_BASE_URL}/auctions/${auctionId}/bids`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bidData),
  });
  return await res.json();
};
