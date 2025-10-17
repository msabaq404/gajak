import { Order } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { Package, CheckCircle, Truck, Clock } from 'lucide-react';

interface OrderCardProps {
  order: Order;
}

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case 'pending':
      return <Clock className="h-5 w-5 text-yellow-500" />;
    case 'shipped':
      return <Truck className="h-5 w-5 text-blue-500" />;
    case 'delivered':
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    default:
      return <Package className="h-5 w-5 text-gray-500" />;
  }
};

const StatusBadge = ({ status }: { status: string }) => {
    const baseClasses = "px-2.5 py-1 text-xs font-semibold rounded-full inline-flex items-center gap-1.5";
    switch (status) {
        case 'pending':
            return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}><Clock className="h-3.5 w-3.5" />Pending</span>;
        case 'paid':
            return <span className={`${baseClasses} bg-green-100 text-green-800`}><CheckCircle className="h-3.5 w-3.5" />Paid</span>;
        case 'shipped':
            return <span className={`${baseClasses} bg-blue-100 text-blue-800`}><Truck className="h-3.5 w-3.5" />Shipped</span>;
        case 'delivered':
            return <span className={`${baseClasses} bg-green-100 text-green-800`}><CheckCircle className="h-3.5 w-3.5" />Delivered</span>;
        case 'cancelled':
            return <span className={`${baseClasses} bg-red-100 text-red-800`}><Package className="h-3.5 w-3.5" />Cancelled</span>;
        default:
            return <span className={`${baseClasses} bg-gray-100 text-gray-800`}><Package className="h-3.5 w-3.5" />{status}</span>;
    }
};


export default function OrderCard({ order }: OrderCardProps) {
  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardHeader className="bg-gray-50 p-4 border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Package className="h-6 w-6 text-gray-500" />
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Order #{order.id.substring(0, 8)}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="text-right">
            <StatusBadge status={order.status} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {order.order_items.map((item, index) => (
            <div key={index} className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <Image
                  src={item.products.image_url || '/hero.png'}
                  alt={item.products.name}
                  width={64}
                  height={64}
                  className="rounded-lg border object-cover"
                />
                <div>
                  <p className="font-medium text-gray-800">{item.products.name}</p>
                  <p className="text-sm text-gray-500">
                    Qty: {item.quantity} &times; ₹{item.unit_price.toFixed(2)}
                  </p>
                </div>
              </div>
              <p className="font-semibold text-gray-800">₹{(item.unit_price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="bg-gray-50 p-4 border-t flex justify-end">
        <div className="text-right">
            <p className="text-sm text-gray-600">Total Amount</p>
            <p className="text-xl font-bold text-gray-900">₹{order.total_amount.toFixed(2)}</p>
        </div>
      </CardFooter>
    </Card>
  );
}
