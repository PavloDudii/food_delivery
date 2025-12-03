import React from 'react';
import { useParams } from 'react-router-dom';

const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams();
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold">Restaurant Detail Page - ID: {id}</h1>
      <p className="mt-4">Coming soon...</p>
    </div>
  );
};

export default RestaurantDetailPage;
