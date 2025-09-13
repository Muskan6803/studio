# AptOrders - Real-Time Order Tracking System

AptOrders is a web application designed to demonstrate a system where clients receive automatic, real-time updates when data changes in a database, without relying on traditional client-side polling. This project was built as part of an interview assignment to showcase design thinking, correctness, and code quality in building real-time systems.

## Problem Statement

The core challenge is to efficiently propagate data changes from a database (in this case, an `orders` table) to all connected clients in real-time. The system should monitor for any insert, update, or delete operations on the `orders` table and immediately push the new data to clients.

## My Approach & Design Thinking

To solve this problem, I chose a modern, full-stack approach using Next.js and Server-Sent Events (SSE).

1.  **Server-Sent Events (SSE):** Instead of having clients poll the server every few seconds (which is inefficient and doesn't scale well), SSE establishes a persistent, unidirectional connection from the server to the client. The server can push data to the client whenever a change occurs, making it perfect for real-time updates. This is a simpler alternative to WebSockets when the data flow is primarily from server to client.

2.  **Next.js Full-Stack Framework:** I used Next.js with the App Router to build both the frontend and the backend API in a single, cohesive project.
    *   **Backend (API Route Handler):** An API Route (`/api/orders/events`) acts as the SSE endpoint. It maintains the connection with clients and streams data updates.
    *   **Frontend (React Server & Client Components):** The UI is built with React. The main page is a React Server Component for a fast initial load, which then renders a Client Component (`<OrdersTable />`). This Client Component is responsible for connecting to the SSE endpoint and managing the real-time state of the orders.

3.  **Database Change Simulation:**
    In a production environment, the backend would be connected to a database that supports change data capture (CDC).
    *   **PostgreSQL:** Use `LISTEN`/`NOTIFY` or Logical Replication.
    *   **MongoDB:** Use Change Streams.
    *   **Firebase/Supabase:** Use built-in real-time subscription features.

    When a change occurs, the database would notify a message broker (like Redis Pub/Sub or RabbitMQ). The Next.js backend would subscribe to this broker and forward messages to clients via SSE.

    For this demonstration, I have **simulated** this process within the SSE route handler. It maintains an in-memory list of orders and uses a `setInterval` function to periodically create new orders or update existing ones, mimicking a live feed of database events. This showcases the core push mechanism without requiring a complex database setup.

4.  **Scalability & Efficiency:**
    *   The SSE approach is far more efficient than polling, as it eliminates unnecessary HTTP requests and reduces latency.
    *   The separation of concerns between server and client components in Next.js improves performance.
    *   While the current simulation runs in-memory on a single server instance, the architecture is designed to be extensible. By introducing a message broker like Redis, the backend can be scaled horizontally across multiple serverless function instances, all listening to a central event source.

## Tech Stack

*   **Framework:** [Next.js](https://nextjs.org/) (React with App Router)
*   **Real-time Communication:** [Server-Sent Events (SSE)](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components:** [shadcn/ui](https://ui.shadcn.com/)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **Icons:** [Lucide React](https://lucide.dev/)

## How to Run the Solution

1.  **Prerequisites:**
    *   Node.js (v18 or later)
    *   npm, pnpm, or yarn

2.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd apt-orders
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

5.  **Open the application:**
    Open your browser and navigate to [http://localhost:9002](http://localhost:9002). You will see an empty table that starts populating with initial orders and then receives real-time updates every few seconds.

## Code Quality & Modularity

The codebase is organized to be clean, modular, and readable:

*   **`src/app/api/orders/events/route.ts`**: The isolated backend service for handling SSE connections and simulating data changes.
*   **`src/app/page.tsx`**: The main entry point for the UI, structured as a Server Component for optimal loading.
*   **`src/components/orders-table.tsx`**: A dedicated Client Component that encapsulates all the logic for connecting to the SSE stream, managing state, and rendering the orders table.
*   **`src/lib/types.ts`**: Centralized TypeScript types for data models (`Order`, `OrderEvent`) to ensure type safety across the application.
*   **`src/app/globals.css`**: Contains the custom color theme as specified in the UI requirements.
