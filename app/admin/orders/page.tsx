"use client";

import { useState, useEffect } from 'react';
import OrderTable from '@/components/admin/OrderTable';
import OrderDetails from '@/components/admin/OrderDetails';
import { AdminOrder } from '@/types';

const AdminOrdersPage = () => {
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/admin/orders");
        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <div>Loading orders...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <div>
      {selectedOrder ? (
        <OrderDetails order={selectedOrder} onBack={() => setSelectedOrder(null)} />
      ) : (
        <>
          <h1 className="text-3xl font-bold mb-6">Manage Orders</h1>
          <OrderTable orders={orders} onOrderSelect={setSelectedOrder} />
        </>
      )}
    </div>
  );
};

export default AdminOrdersPage;
