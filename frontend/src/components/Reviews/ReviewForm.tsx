import React, { useState } from 'react';
import { Star, AlertCircle } from 'lucide-react';
import { reviewAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface ReviewFormProps {
  restaurantId: number;
  onReviewSubmitted: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ restaurantId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('You must be logged in to leave a review');
      return;
    }

    if (user.role !== 'customer') {
      setError('Only customers can leave reviews');
      return;
    }

    setLoading(true);

    try {
      await reviewAPI.create({
        restaurant_id: restaurantId,
        rating,
        comment: comment.trim() || undefined,
      });

      setRating(5);
      setComment('');
      onReviewSubmitted();
    } catch (err: any) {
      if (err.response?.status === 400) {
        setError('You have already reviewed this restaurant. You can edit your existing review below.');
      } else if (err.response?.status === 403) {
        setError('Only customers can leave reviews');
      } else {
        setError(err.response?.data?.detail || 'Failed to submit review');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStars = () => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${
                star <= rating
                  ? 'text-yellow-500 fill-yellow-500'
                  : 'text-gray-300 hover:text-yellow-400'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (!user) {
    return null;
  }

  if (user.role !== 'customer') {
    return (
      <div className="card p-6 bg-gray-50">
        <p className="text-gray-600 text-center">
          Only customers can leave reviews
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Write a Review</h3>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-start">
          <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Your Rating *
          </label>
          {renderStars()}
          <p className="text-sm text-gray-600 mt-2 font-medium">
            {rating === 1 && 'Poor'}
            {rating === 2 && 'Fair'}
            {rating === 3 && 'Good'}
            {rating === 4 && 'Very Good'}
            {rating === 5 && 'Excellent'}
          </p>
        </div>

        <div>
          <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-3">
            Your Review (optional)
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            maxLength={1000}
            className="input-field"
            placeholder="Share your experience..."
          />
          <p className="text-sm text-gray-500 mt-2">
            {comment.length}/1000 characters
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3"
        >
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
