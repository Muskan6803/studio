# **App Name**: AptOrders

## Core Features:

- Database Change Detection: Monitors the 'orders' table for any insert, update, or delete operations.
- Real-time Notification System: Publishes database changes to connected clients using server-sent events. SSE will require clients to open up connections to the server to listen to changes as they happen in real time.
- Data Formatting and Delivery: Formats the changed data into JSON and sends it to the connected clients.
- Client Interface: Provides a simple user interface to display real-time updates to the 'orders' table.

## Style Guidelines:

- Primary color: Deep teal (#008080) for a professional, trustworthy feel. Note: currently only Google Fonts are supported.
- Background color: Light gray (#F0F0F0) for a clean, neutral backdrop.
- Accent color: Soft gold (#D4A373) to highlight important data and actions.
- Body and headline font: 'Inter', a grotesque-style sans-serif, provides a clean and modern aesthetic, suitable for both headlines and body text.
- Use simple, clear icons to represent order statuses (e.g., a clock for 'pending', a truck for 'shipped', a checkmark for 'delivered').
- Display order data in a tabular format, with clear columns for ID, customer name, product name, status, and update timestamp.
- Use subtle animations or transitions when order data is updated to provide a visual cue to the user.