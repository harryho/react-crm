// Thin pass-through to src/data/repository.ts. Kept as its own module so
// every page/loader's import stays `../api/client` regardless of how the
// data layer is implemented underneath - the repository itself is what
// actually holds the in-memory data and simulated latency.
import type { User, Staff, Category, Product, Order, Carrier, OrderShipTo } from '../types';
import * as repository from '../data/repository';

export function fetchUsers(): Promise<User[]> {
  return repository.getUsers();
}

export function fetchUserById(id: number): Promise<User> {
  return repository.getUserById(id);
}

export function createUser(data: Omit<User, 'userId'>): Promise<User> {
  return repository.createUser(data);
}

export function updateUser(id: number, data: Omit<User, 'userId'>): Promise<User> {
  return repository.updateUser(id, data);
}

export function deleteUser(id: number): Promise<void> {
  return repository.deleteUser(id);
}

export function fetchStaff(): Promise<Staff[]> {
  return repository.getStaff();
}

export function fetchCategories(): Promise<Category[]> {
  return repository.getCategories();
}

export function fetchProducts(): Promise<Product[]> {
  return repository.getProducts();
}

export function fetchProductById(id: number): Promise<Product> {
  return repository.getProductById(id);
}

export function createProduct(data: Omit<Product, 'productId'>): Promise<Product> {
  return repository.createProduct(data);
}

export function updateProduct(id: number, data: Omit<Product, 'productId'>): Promise<Product> {
  return repository.updateProduct(id, data);
}

export function deleteProduct(id: number): Promise<void> {
  return repository.deleteProduct(id);
}

export function fetchOrders(): Promise<Order[]> {
  return repository.getOrders();
}

export function fetchOrderById(id: number): Promise<Order> {
  return repository.getOrderById(id);
}

export function updateOrderStatus(id: number, status: string): Promise<Order> {
  return repository.updateOrderStatus(id, status);
}

export function fetchCarriers(): Promise<Carrier[]> {
  return repository.getCarriers();
}

export function createOrder(data: {
  userId: number;
  items: { variantId: number; qty: number }[];
  shipTo: OrderShipTo;
}): Promise<Order> {
  return repository.createOrder(data);
}

export function recordPayment(
  orderId: number,
  data: { provider: string; amount: number; providerRef?: string }
): Promise<Order> {
  return repository.recordPayment(orderId, data);
}

export function recordShipment(
  orderId: number,
  data: { carrierId: number; trackingNumber?: string }
): Promise<Order> {
  return repository.recordShipment(orderId, data);
}
