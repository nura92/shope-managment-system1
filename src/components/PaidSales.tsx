import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Sale {
  id: string;
  sale_date: string;
  total_amount: number;
  paid_amount: number;
  customers: {
    full_name: string;
    phone_number: string;
  };
}

export default function PaidSales() {
  const { profile } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaidSales();
  }, []);

  const fetchPaidSales = async () => {
    if (!profile?.shop_id) return;

    setLoading(true);
    const { data } = await supabase
      .from('sales')
      .select('id, sale_date, total_amount, paid_amount, customers(full_name, phone_number)')
      .eq('shop_id', profile.shop_id)
      .eq('status', 'paid')
      .order('sale_date', { ascending: false });

    if (data) setSales(data as Sale[]);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold mb-6">Paid Sales</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-bold mb-6">Paid Sales</h2>

      {sales.length === 0 ? (
        <p className="text-gray-600 text-center py-4">No paid sales yet</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b">
              <tr>
                <th className="text-left py-3 px-4">Date</th>
                <th className="text-left py-3 px-4">Customer</th>
                <th className="text-left py-3 px-4">Phone</th>
                <th className="text-left py-3 px-4">Total Amount</th>
                <th className="text-left py-3 px-4">Paid Amount</th>
                <th className="text-left py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id} className="border-b">
                  <td className="py-3 px-4">{sale.sale_date}</td>
                  <td className="py-3 px-4">{sale.customers.full_name}</td>
                  <td className="py-3 px-4">{sale.customers.phone_number}</td>
                  <td className="py-3 px-4">{Number(sale.total_amount).toFixed(2)} ETB</td>
                  <td className="py-3 px-4">{Number(sale.paid_amount).toFixed(2)} ETB</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                      Paid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
