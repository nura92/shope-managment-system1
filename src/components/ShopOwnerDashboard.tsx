import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Users, Package, ShoppingCart, DollarSign, TrendingUp } from 'lucide-react';
import CustomerManagement from './CustomerManagement';
import ProductManagement from './ProductManagement';
import SalesManagement from './SalesManagement';
import PaidSales from './PaidSales';
import RemainingSales from './RemainingSales';
import Reports from './Reports';

type View = 'dashboard' | 'customers' | 'products' | 'sales' | 'paid' | 'remaining' | 'reports';

interface DailyStats {
  totalPaid: number;
  totalRemaining: number;
}

export default function ShopOwnerDashboard() {
  const { signOut, profile } = useAuth();
  const [view, setView] = useState<View>('dashboard');
  const [stats, setStats] = useState<DailyStats>({ totalPaid: 0, totalRemaining: 0 });
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);

  useEffect(() => {
    if (profile?.subscription_end) {
      const endDate = new Date(profile.subscription_end);
      const today = new Date();
      setSubscriptionExpired(endDate < today);
    }

    if (profile?.is_active && !subscriptionExpired) {
      fetchDailyStats();
    }
  }, [profile]);

  const fetchDailyStats = async () => {
    if (!profile?.shop_id) return;

    const today = new Date().toISOString().split('T')[0];

    const { data } = await supabase
      .from('sales')
      .select('paid_amount, remaining_amount')
      .eq('shop_id', profile.shop_id)
      .eq('sale_date', today);

    if (data) {
      const totalPaid = data.reduce((sum, sale) => sum + Number(sale.paid_amount), 0);
      const totalRemaining = data.reduce((sum, sale) => sum + Number(sale.remaining_amount), 0);
      setStats({ totalPaid, totalRemaining });
    }
  };

  if (!profile?.is_active) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-xl font-bold mb-4">Account Deactivated</h2>
          <p className="text-gray-600 mb-4">Your account has been deactivated. Please contact the administrator.</p>
          <button onClick={signOut} className="bg-blue-600 text-white px-4 py-2 rounded-md">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (subscriptionExpired) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-xl font-bold mb-4">Subscription Expired</h2>
          <p className="text-gray-600 mb-4">Your subscription has expired. Please renew your payment.</p>
          <button onClick={signOut} className="bg-blue-600 text-white px-4 py-2 rounded-md">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Shop Dashboard</h1>
            <p className="text-sm text-gray-600">{profile?.username}</p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-md"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6 overflow-x-auto">
          <button
            onClick={() => setView('dashboard')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'dashboard' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setView('customers')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'customers' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Customers
          </button>
          <button
            onClick={() => setView('products')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'products' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Products
          </button>
          <button
            onClick={() => setView('sales')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'sales' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            New Sale
          </button>
          <button
            onClick={() => setView('paid')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'paid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Paid
          </button>
          <button
            onClick={() => setView('remaining')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'remaining' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Remaining
          </button>
          <button
            onClick={() => setView('reports')}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              view === 'reports' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            Reports
          </button>
        </div>

        {view === 'dashboard' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalPaid.toFixed(2)} ETB</p>
                    <p className="text-gray-600">Today's Paid Amount</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-orange-600" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalRemaining.toFixed(2)} ETB</p>
                    <p className="text-gray-600">Today's Remaining Amount</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setView('customers')}
                className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow text-left"
              >
                <Users className="w-8 h-8 text-blue-600 mb-2" />
                <h3 className="font-bold mb-1">Add Customer</h3>
                <p className="text-sm text-gray-600">Manage customer information</p>
              </button>

              <button
                onClick={() => setView('products')}
                className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow text-left"
              >
                <Package className="w-8 h-8 text-green-600 mb-2" />
                <h3 className="font-bold mb-1">Add Product</h3>
                <p className="text-sm text-gray-600">Manage product catalog</p>
              </button>

              <button
                onClick={() => setView('sales')}
                className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow text-left"
              >
                <ShoppingCart className="w-8 h-8 text-orange-600 mb-2" />
                <h3 className="font-bold mb-1">New Sale</h3>
                <p className="text-sm text-gray-600">Record a new sale</p>
              </button>
            </div>
          </div>
        )}

        {view === 'customers' && <CustomerManagement />}
        {view === 'products' && <ProductManagement />}
        {view === 'sales' && <SalesManagement onSuccess={() => fetchDailyStats()} />}
        {view === 'paid' && <PaidSales />}
        {view === 'remaining' && <RemainingSales />}
        {view === 'reports' && <Reports />}
      </div>
    </div>
  );
}
