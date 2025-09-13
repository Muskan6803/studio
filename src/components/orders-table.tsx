"use client";

import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Order, OrderStatus, OrderEvent } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Clock, Truck, CheckCircle2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

const statusConfig: Record<
  OrderStatus,
  { icon: React.ElementType; colorClasses: string }
> = {
  pending: {
    icon: Clock,
    colorClasses: 'bg-accent/80 text-accent-foreground border-accent',
  },
  shipped: {
    icon: Truck,
    colorClasses: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800',
  },
  delivered: {
    icon: CheckCircle2,
    colorClasses: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
  },
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const { icon: Icon, colorClasses } = statusConfig[status];
  return (
    <Badge variant="outline" className={cn('capitalize', colorClasses)}>
      <Icon className="h-3.5 w-3.5 mr-1.5" />
      {status}
    </Badge>
  );
}

export function OrdersTable() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [highlightedRows, setHighlightedRows] = useState(new Set<number>());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const eventSource = new EventSource('/api/orders/events');
    
    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      const data: OrderEvent = JSON.parse(event.data);
      const highlight = (id: number) => {
        setHighlightedRows((prev) => new Set(prev).add(id));
        setTimeout(() => {
          setHighlightedRows((prev) => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
          });
        }, 2000);
      };

      switch (data.type) {
        case 'INITIAL_STATE': {
          const initialOrders = data.payload as Order[];
          setOrders(initialOrders);
          break;
        }
        case 'NEW': {
          const newOrder = data.payload as Order;
          setOrders((prev) => [newOrder, ...prev]);
          highlight(newOrder.id);
          break;
        }
        case 'UPDATE': {
          const updatedOrder = data.payload as Order;
          setOrders((prev) =>
            prev.map((order) =>
              order.id === updatedOrder.id ? updatedOrder : order
            )
          );
          highlight(updatedOrder.id);
          break;
        }
      }
    };
    
    eventSource.onerror = () => {
      setIsConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Live Orders Feed</CardTitle>
            <CardDescription>
              This table updates automatically with the latest order information.
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <span
              className={cn(
                'h-3 w-3 rounded-full animate-pulse',
                isConnected ? 'bg-green-500' : 'bg-red-500'
              )}
            />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedOrders.length > 0 ? (
                sortedOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className={cn(
                      'transition-colors duration-1000',
                      highlightedRows.has(order.id) ? 'bg-accent/20' : ''
                    )}
                  >
                    <TableCell className="font-medium">#{order.id}</TableCell>
                    <TableCell>{order.customer_name}</TableCell>
                    <TableCell>{order.product_name}</TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(order.updated_at), { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                Array.from({ length: 5 }).map((_, i) => (
                   <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-7 w-28 rounded-full" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
         {sortedOrders.length === 0 && (
          <p className="text-center text-muted-foreground pt-8">
            Waiting for order data...
          </p>
        )}
      </CardContent>
    </Card>
  );
}
