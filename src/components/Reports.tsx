import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ReportStats {
  totalSales: number;
  totalPaid: number;
  totalRemaining: number;
  salesCount: number;
}

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly';

export default function Reports() {
  const { profile } = useAuth();
  const [period, setPeriod] = useState<Period>('daily');
  const [stats, setStats] = useState<ReportStats>({
    totalSales: 0,
    totalPaid: 0,
    totalRemaining: 0,
    salesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [period]);

  const getDateRange = () => {
    const today = new Date();
    let startDate = new Date();

    switch (period) {
      case 'daily':
        startDate = today;
        break;
      case 'weekly':
        startDate.setDate(today.getDate() - 7);
        break;
      case 'monthly':
        startDate.setMonth(today.getMonth() - 1);
        break;
      case 'yearly':
        startDate.setFullYear(today.getFullYear() - 1);
        break;
    }

    return startDate.toISOString().split('T')[0];
  };

  const fetchStats = async () => {
    if (!profile?.shop_id) return;

    setLoading(true);
    const startDate = getDateRange();

    const { data } = await supabase
      .from('sales')
      .select('total_amount, paid_amount, remaining_amount')
      .eq('shop_id', profile.shop_id)
      .gte('sale_date', startDate);

    if (data) {
      const totalSales = data.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
      const totalPaid = data.reduce((sum, sale) => sum + Number(sale.paid_amount), 0);
      const totalRemaining = data.reduce((sum, sale) => sum + Number(sale.remaining_amount), 0);

      setStats({
        totalSales,
        totalPaid,
        totalRemaining,
        salesCount: data.length,
      });
    }

    setLoading(false);
  };

  const getPeriodLabel = () => {
    switch (period) {
      case 'daily':
        return 'Today';
      case 'weekly':
        return 'Last 7 Days';
      case 'monthly':
        return 'Last 30 Days';
      case 'yearly':
        return 'Last Year';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-bold mb-6">Reports & Analysis</h2>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setPeriod('daily')}
          className={`px-4 py-2 rounded-md ${
            period === 'daily' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Daily
        </button>
        <button
          onClick={() => setPeriod('weekly')}
          className={`px-4 py-2 rounded-md ${
            period === 'weekly' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Weekly
        </button>
        <button
          onClick={() => setPeriod('monthly')}
          className={`px-4 py-2 rounded-md ${
            period === 'monthly' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setPeriod('yearly')}
          className={`px-4 py-2 rounded-md ${
            period === 'yearly' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Yearly
        </button>
      </div>

      {loading ? (
        <p className="text-gray-600">Loading...</p>
      ) : (
        <div>
          <h3 className="text-lg font-medium mb-4">{getPeriodLabel()} Summary</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Sales</p>
              <p className="text-2xl font-bold text-blue-600">{stats.salesCount}</p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Sales Amount</p>
              <p className="text-2xl font-bold text-green-600">{stats.totalSales.toFixed(2)} ETB</p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Paid</p>
              <p className="text-2xl font-bold text-green-600">{stats.totalPaid.toFixed(2)} ETB</p>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Remaining</p>
              <p className="text-2xl font-bold text-orange-600">{stats.totalRemaining.toFixed(2)} ETB</p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Summary</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>Total number of sales: {stats.salesCount}</li>
              <li>Total revenue: {stats.totalSales.toFixed(2)} ETB</li>
              <li>Amount collected: {stats.totalPaid.toFixed(2)} ETB</li>
              <li>Outstanding balance: {stats.totalRemaining.toFixed(2)} ETB</li>
              <li>
                Collection rate: {stats.totalSales > 0 ? ((stats.totalPaid / stats.totalSales) * 100).toFixed(1) : 0}%
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
