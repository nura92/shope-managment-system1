import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Product {
  category: string;
  type: string;
}

interface SaleItem {
  quantity: number;
  unit_price: number;
  total_price: number;
  products: Product;
}

interface Sale {
  id: string;
  sale_date: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  customers: {
    full_name: string;
    phone_number: string;
  };
  sale_items: SaleItem[];
}

export default function RemainingSales() {
  const { profile } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [expandedSale, setExpandedSale] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRemainingSales();
  }, []);

  const fetchRemainingSales = async () => {
    if (!profile?.shop_id) return;

    setLoading(true);
    const { data } = await supabase
      .from('sales')
      .select(`
        id,
        sale_date,
        total_amount,
        paid_amount,
        remaining_amount,
        customers(full_name, phone_number),
        sale_items(quantity, unit_price, total_price, products(category, type))
      `)
      .eq('shop_id', profile.shop_id)
      .eq('status', 'partial')
      .order('sale_date', { ascending: false });

    if (data) setSales(data as Sale[]);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold mb-6">Remaining Payments</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-bold mb-6">Remaining Payments</h2>

      {sales.length === 0 ? (
        <p className="text-gray-600 text-center py-4">No remaining payments</p>
      ) : (
        <div className="space-y-4">
          {sales.map((sale) => (
            <div key={sale.id} className="border rounded-lg">
              <div
                className="p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedSale(expandedSale === sale.id ? null : sale.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium">{sale.customers.full_name}</p>
                    <p className="text-sm text-gray-600">{sale.customers.phone_number}</p>
                    <p className="text-sm text-gray-600">Date: {sale.sale_date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total: {Number(sale.total_amount).toFixed(2)} ETB</p>
                    <p className="text-sm text-gray-600">Paid: {Number(sale.paid_amount).toFixed(2)} ETB</p>
                    <p className="font-medium text-orange-600">
                      Remaining: {Number(sale.remaining_amount).toFixed(2)} ETB
                    </p>
                  </div>
                  {expandedSale === sale.id ? (
                    <ChevronUp className="w-5 h-5 ml-2 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 ml-2 text-gray-400" />
                  )}
                </div>
              </div>

              {expandedSale === sale.id && (
                <div className="border-t p-4 bg-gray-50">
                  <h4 className="font-medium mb-2">Products Purchased:</h4>
                  <div className="space-y-2">
                    {sale.sale_items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>
                          {item.products.category} - {item.products.type} x {item.quantity}
                        </span>
                        <span>{Number(item.total_price).toFixed(2)} ETB</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
