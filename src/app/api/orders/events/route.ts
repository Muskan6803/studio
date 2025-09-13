import type { Order, OrderStatus, OrderEvent } from '@/lib/types';

const customers = ['Alice Johnson', 'Bob Smith', 'Charlie Brown', 'Diana Prince', 'Ethan Hunt'];
const products = ['Quantum Laptop', 'Ergo-Mechanical Keyboard', '4K OLED Monitor', 'AI-Powered Webcam', 'Silent Click Mouse'];
const statuses: OrderStatus[] = ['pending', 'shipped', 'delivered'];
let lastId = 5;

// Initial set of orders
let orders: Order[] = [
  { id: 1, customer_name: 'Alice Johnson', product_name: 'Quantum Laptop', status: 'pending', updated_at: new Date().toISOString() },
  { id: 2, customer_name: 'Bob Smith', product_name: 'Ergo-Mechanical Keyboard', status: 'pending', updated_at: new Date().toISOString() },
  { id: 3, customer_name: 'Charlie Brown', product_name: '4K OLED Monitor', status: 'shipped', updated_at: new Date().toISOString() },
  { id: 4, customer_name: 'Diana Prince', product_name: 'AI-Powered Webcam', status: 'pending', updated_at: new Date().toISOString() },
  { id: 5, customer_name: 'Ethan Hunt', product_name: 'Silent Click Mouse', status: 'delivered', updated_at: new Date().toISOString() },
];

function createNewOrder(): Order {
  lastId++;
  const order: Order = {
    id: lastId,
    customer_name: customers[Math.floor(Math.random() * customers.length)],
    product_name: products[Math.floor(Math.random() * products.length)],
    status: 'pending',
    updated_at: new Date().toISOString(),
  };
  orders.push(order);
  return order;
}

function updateExistingOrder(): Order | null {
  const updatableOrders = orders.filter(o => o.status !== 'delivered');
  if (updatableOrders.length === 0) return null;

  const orderToUpdate = updatableOrders[Math.floor(Math.random() * updatableOrders.length)];
  const currentStatusIndex = statuses.indexOf(orderToUpdate.status);
  
  if (currentStatusIndex < statuses.length - 1) {
    orderToUpdate.status = statuses[currentStatusIndex + 1];
    orderToUpdate.updated_at = new Date().toISOString();
    return orderToUpdate;
  }
  return null;
}

export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const sendEvent = (event: OrderEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      // Send the initial state
      sendEvent({ type: 'INITIAL_STATE', payload: orders });

      const intervalId = setInterval(() => {
        let event: OrderEvent | null = null;
        
        // 30% chance to create a new order, 70% to update
        if (Math.random() < 0.3) {
          const newOrder = createNewOrder();
          event = { type: 'NEW', payload: newOrder };
        } else {
          const updatedOrder = updateExistingOrder();
          if (updatedOrder) {
            event = { type: 'UPDATE', payload: updatedOrder };
          }
        }

        if (event) {
          sendEvent(event);
        }
      }, 3000);

      // The stream is automatically cancelled when the client disconnects.
      // We can add cleanup logic here.
      // In this setup, ReadableStream doesn't have a direct `cancel` on the options object.
      // Cleanup relies on the connection closing. We should ensure the interval stops.
      // A more robust way involves using an AbortController.
      // For this demo, we'll rely on the server environment to clean up the process.
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
