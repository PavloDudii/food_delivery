import React, { useState, useEffect } from 'react';
import { Star, User as UserIcon, Edit2, Trash2 } from 'lucide-react';
import { reviewAPI } from '../../services/api';
import type { Review } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface ReviewListProps {
  restaurantId: number;
  onReviewChange?: () => void;
}

const ReviewList: React.FC<ReviewListProps> = ({ restaurantId, onReviewChange }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<number | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadReviews();
  }, [restaurantId]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const data = await reviewAPI.getByRestaurant(restaurantId);
      setReviews(data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (review: Review) => {
    setEditingReview(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment || '');
  };

  const handleUpdate = async (reviewId: number) => {
    try {
      await reviewAPI.update(reviewId, {
        rating: editRating,
        comment: editComment,
      });
      setEditingReview(null);
      await loadReviews();
      onReviewChange?.();
    } catch (error) {
      console.error('Error updating review:', error);
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
      await reviewAPI.delete(reviewId);
      await loadReviews();
      onReviewChange?.();
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const renderEditStars = (currentRating: number, setRating: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className="focus:outline-none"
          >
            <Star
              className={`w-6 h-6 transition-colors ${
                star <= currentRating
                  ? 'text-yellow-500 fill-yellow-500'
                  : 'text-gray-300 hover:text-yellow-400'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-20 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-gray-600">
        <p>No reviews yet. Be the first to review this restaurant!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="card p-6">
          {editingReview === review.id ? (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Rating</label>
                {renderEditStars(editRating, setEditRating)}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Comment</label>
                <textarea
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  className="input-field"
                  placeholder="Share your experience..."
                />
                <p className="text-sm text-gray-500 mt-2">
                  {editComment.length}/1000 characters
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleUpdate(review.id)}
                  className="btn-primary px-6 py-2"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingReview(null)}
                  className="btn-secondary px-6 py-2"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-lg">{review.username}</p>
                    <p className="text-sm text-gray-500">{formatDate(review.created_at)}</p>
                  </div>
                </div>

                {user && user.id === review.user_id && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(review)}
                      className="p-2.5 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Edit review"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="p-2.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete review"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mb-3">{renderStars(review.rating)}</div>

              {review.comment && (
                <p className="text-gray-700 leading-relaxed">{review.comment}</p>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default ReviewList;
