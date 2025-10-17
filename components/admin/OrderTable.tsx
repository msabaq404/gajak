"use client";

import { AdminOrder } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  User,
  Calendar,
  IndianRupee,
  ChevronRight,
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";

interface OrderTableProps {
  orders: AdminOrder[];
  onOrderSelect: (order: AdminOrder) => void;
}

const OrderTable: React.FC<OrderTableProps> = ({ orders, onOrderSelect }) => {
  const StatusBadge = ({ status }: { status: string }) => {
    let variant: "default" | "secondary" | "destructive" | "outline";
    switch (status.toLowerCase()) {
      case "paid":
        variant = "default";
        break;
      case "pending":
        variant = "secondary";
        break;
      case "failed":
      case "cancelled":
        variant = "destructive";
        break;
      default:
        variant = "outline";
    }
    return <Badge variant={variant}>{status}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>A list of recent orders.</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Table for larger screens */}
        <div className="hidden md:block border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted hover:bg-muted">
                <TableHead className="font-medium">Order ID</TableHead>
                <TableHead className="font-medium">Date</TableHead>
                <TableHead className="font-medium">Customer</TableHead>
                <TableHead className="text-right font-medium">Total</TableHead>
                <TableHead className="text-center font-medium">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow
                    key={order.id}
                    onClick={() => onOrderSelect(order)}
                    className="cursor-pointer hover:bg-muted/50"
                  >
                    <TableCell className="font-mono text-sm">
                      {order.id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>
                      {new Date(order.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{order.customers?.full_name || "N/A"}</TableCell>
                    <TableCell className="text-right">
                      ₹{order.total_amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={order.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Cards for smaller screens */}
        <div className="md:hidden space-y-4">
          {orders.length === 0 ? (
             <div className="text-center text-gray-500 py-10">
                No orders found.
              </div>
          ) : (
            orders.map((order) => (
              <Card
                key={order.id}
                onClick={() => onOrderSelect(order)}
                className="cursor-pointer hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <CardTitle className="text-base font-mono">
                        {order.id.substring(0, 8)}...
                      </CardTitle>
                    </div>
                     <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-gray-600">
                      <User className="h-4 w-4 mr-2" /> Customer
                    </span>
                    <span>{order.customers?.full_name || "N/A"}</span>
                  </div>
                   <div className="flex items-center justify-between">
                    <span className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" /> Date
                    </span>
                    <span>{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-gray-600">
                      <IndianRupee className="h-4 w-4 mr-2" /> Total
                    </span>
                    <span className="font-semibold">₹{order.total_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t mt-2">
                    <span className="font-medium">Status</span>
                    <StatusBadge status={order.status} />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderTable;
