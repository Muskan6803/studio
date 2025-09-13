export type OrderStatus = 'pending' | 'shipped' | 'delivered';

export type Order = {
  id: number;
  customer_name: string;
  product_name: string;
  status: OrderStatus;
  updated_at: string;
};

export type OrderEvent = {
  type: 'INITIAL_STATE' | 'NEW' | 'UPDATE';
  payload: Order | Order[];
};
