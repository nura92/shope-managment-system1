# Shop Sales & Customer Management System

A secure, multi-shop sales and customer management system built with React, TypeScript, Supabase, and Tailwind CSS.

## Features

- Multi-shop support with complete data isolation
- Role-based access control (Super Admin and Shop Owners)
- Customer management with search functionality
- Product catalog management
- Sales and payment tracking
- Paid vs Remaining payment views
- Daily, weekly, monthly, and yearly reports
- Subscription-based access control
- Mobile-responsive design

## Setup Instructions

### 1. Database Setup

The database schema has already been created with the following tables:
- shops
- profiles
- customers
- products
- sales
- sale_items
- payments

All tables have Row Level Security (RLS) enabled for secure data access.

### 2. Create Super Admin Account

To create a super admin account, you need to:

1. Go to your Supabase Dashboard
2. Navigate to Authentication > Users
3. Click "Add User" and create a new user with:
   - Email: `admin@example.com` (or your preferred email)
   - Password: Your secure password
4. After the user is created, note the User ID

5. Go to SQL Editor in Supabase and run this query (replace YOUR_USER_ID with the actual user ID):

```sql
INSERT INTO profiles (id, username, role, is_active)
VALUES ('YOUR_USER_ID', 'superadmin', 'super_admin', true);
```

### 3. Login as Super Admin

1. Visit your application
2. Login with the email and password you created
3. You'll be redirected to the Admin Dashboard

### 4. Create Shop Owners

As a Super Admin, you can now:
1. Create shop owners from the Admin Dashboard
2. Each shop owner will have:
   - Their own shop
   - Unique credentials
   - Subscription dates
   - Active/Inactive status

### 5. Shop Owner Features

Shop owners can:
- Add and search customers
- Manage product catalog
- Record sales with multiple products
- Track paid and remaining payments
- View daily statistics
- Generate reports (daily, weekly, monthly, yearly)

## System Architecture

### Authentication
- Supabase Auth for user authentication
- JWT tokens for session management
- Role-based access control through profiles table

### Data Security
- Row Level Security (RLS) on all tables
- Shop owners can only access their own shop data
- Super Admin has access to all data
- All policies enforce authentication and ownership checks

### Sales Flow
1. Select customer (by phone number search)
2. Add products with quantities
3. System calculates total amount
4. Enter paid amount
5. System automatically calculates remaining amount
6. Sale is marked as "paid" or "partial" based on payment status

### Subscription System
- Each shop owner has subscription start and end dates
- Access is automatically blocked when subscription expires
- Only Super Admin can manage subscriptions

## Database Schema

### profiles
Extended user information linked to Supabase Auth users:
- role: 'super_admin' or 'shop_owner'
- shop_id: Links to shops table (null for super_admin)
- subscription dates and active status

### shops
Shop information for each business

### customers
Customer data with unique phone numbers per shop

### products
Product catalog with category, type, unit, and pricing

### sales
Sales transactions with payment tracking

### sale_items
Individual line items for each sale

### payments
Payment records for tracking installments

## Usage Tips

1. **Customer Phone Numbers**: Must be unique within each shop
2. **Product Units**: Choose between Carton and Kilogram
3. **Partial Payments**: Enter any amount less than total to mark as partial
4. **Remaining Payments**: Automatically move to "Paid" when fully paid
5. **Reports**: Switch between different time periods for analysis

## Security Notes

- Never share Super Admin credentials
- Shop owners cannot access other shops' data
- All data is protected by Row Level Security
- Subscriptions are managed only by Super Admin
- Inactive accounts are automatically blocked from access
