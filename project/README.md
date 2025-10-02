# AutopilotAI POS Management System

A modern Point of Sale (POS) system built with React, TypeScript, and Supabase for restaurant management.

## Features

- **Menu Management**: Add, edit, and manage menu items with categories
- **POS Billing**: Process orders with customizable items and payment modes
- **Live Orders**: Track active orders and KOTs (Kitchen Order Tickets)
- **Inventory Management**: Monitor stock levels and low stock alerts
- **Reports & Analytics**: View sales reports and business insights
- **User Authentication**: Role-based access for admin and cashier users

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL database, Authentication, Real-time)
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Routing**: React Router DOM

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd autopilotai-pos
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your Supabase credentials in `.env`:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Set up the database:
   - Go to your Supabase project dashboard
   - Navigate to the SQL Editor
   - Run the migration file: `supabase/migrations/create_menu_tables.sql`

6. Start the development server:
```bash
npm run dev
```

## Database Schema

### Menu Categories
- `id` (UUID, Primary Key)
- `name` (Text, Unique)
- `created_at` (Timestamp)

### Menu Items
- `id` (UUID, Primary Key)
- `name` (Text)
- `price` (Decimal)
- `category_id` (UUID, Foreign Key)
- `gst_applicable` (Boolean, Default: true)
- `created_at` (Timestamp)
- `is_active` (Boolean, Default: true)

## Demo Credentials

- **Admin**: admin@autopilotai.com / admin
- **Cashier**: cashier@autopilotai.com / cashier

## Usage

1. **Login**: Use demo credentials or set up your own authentication
2. **Menu Management**: Add/edit menu items and categories
3. **POS Billing**: Process customer orders and payments
4. **Live Orders**: Monitor active orders and generate KOTs
5. **Reports**: View sales analytics and business insights

## Features Overview

### Menu Management
- Create and organize menu items by categories
- Set prices and GST applicability
- Soft delete items (set inactive instead of permanent deletion)
- Real-time updates across all screens

### POS System
- Add items to cart with customizations
- Apply discounts and coupons
- Multiple payment modes (Cash, Card, UPI)
- Generate bills and KOTs
- Table management for dine-in orders

### Live Orders
- Track active orders in real-time
- Add additional items to existing orders
- Settle orders with different payment methods
- Order deletion with audit trail

### Inventory Management
- Monitor stock levels
- Low stock alerts
- Update quantities
- Track inventory movements

### Reports & Analytics
- Daily sales summaries
- Payment mode distribution
- Popular items analysis
- Deleted orders audit trail

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.