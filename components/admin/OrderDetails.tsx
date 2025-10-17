import { AdminOrder } from "@/types";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface OrderDetailsProps {
  order: AdminOrder;
  onBack: () => void;
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onBack }) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Order Details</CardTitle>
            <CardDescription>Full details for order ID: {order.id.substring(0, 8)}...</CardDescription>
          </div>
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Customer Details Section */}
        <div>
          <h3 className="text-lg font-medium mb-2">Customer Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="space-y-1">
              <p className="font-medium text-gray-500">Name</p>
              <p>{order.customers?.full_name || 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-500">Email</p>
              <p>{order.customers?.email || 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-500">Phone</p>
              <p>{order.customers?.phone || 'N/A'}</p>
            </div>
            <div className="space-y-1 md:col-span-2">
              <p className="font-medium text-gray-500">Shipping Address</p>
              <address className="not-italic">
                {order.customers?.address || 'No address provided'}<br />
                {order.customers?.city}, {order.customers?.postal_code}
              </address>
            </div>
          </div>
        </div>

        {/* Order Details Section */}
        <div>
          <h3 className="text-lg font-medium mb-2 pt-4 border-t">Order Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-1">
              <p className="font-medium text-gray-500">Order ID</p>
              <p className="break-all">{order.id}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-500">Order Date</p>
              <p>{new Date(order.created_at).toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-500">Total Amount</p>
              <p className="font-semibold">₹{order.total_amount.toFixed(2)}</p>
            </div>
             <div className="space-y-1">
              <p className="font-medium text-gray-500">Status</p>
              <p>{order.status}</p>
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div>
            <h3 className="font-medium text-lg mt-4 mb-2 pt-4 border-t">Items</h3>
            <div className="space-y-4">
              {order.order_items.map((item, index) => (
                <div key={index} className="flex flex-col xs:flex-row items-start xs:items-center justify-between p-2 border rounded-md">
                  <div className="flex items-center space-x-2 mb-2 xs:mb-0">
                    {item.products?.image_url && (
                      <Image
                        src={item.products.image_url}
                        alt={item.products.name}
                        width={50}
                        height={50}
                        className="rounded w-[40px] h-[40px] xs:w-[50px] xs:h-[50px]"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-sm">{item.products?.name}</p>
                      <p className="text-xs text-gray-500">
                        {item.quantity} x ₹{item.unit_price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-sm self-end xs:self-center">
                    ₹{(item.quantity * item.unit_price).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
      </CardContent>
    </Card>
  );
};

export default OrderDetails;
