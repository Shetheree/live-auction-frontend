import React, { useState } from 'react';
import { createAuction } from '../utils/api';
import './CreateAuction.css';

function CreateAuction({ currentUser, onClose, onAuctionCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startingPrice: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const auctionData = {
        title: formData.title,
        description: formData.description,
        startingPrice: parseFloat(formData.startingPrice),
        createdBy: currentUser.username,
      };

      const createdAuction = await createAuction(auctionData);
      onAuctionCreated(createdAuction);
      onClose();
    } catch (err) {
      setError('Error creating auction: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-auction-overlay" onClick={onClose}>
      <div className="create-auction-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Auction</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="Enter auction title"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              placeholder="Describe your item"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>Starting Price ($)</label>
            <input
              type="number"
              value={formData.startingPrice}
              onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="submit-button">
              {loading ? 'Creating...' : 'Create Auction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateAuction;

