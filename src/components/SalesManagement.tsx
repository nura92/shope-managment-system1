import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Search, Plus, Trash2 } from 'lucide-react';

interface Customer {
  id: string;
  full_name: string;
  phone_number: string;
}

interface Product {
  id: string;
  category: string;
  type: string;
  unit: string;
  unit_price: number;
}

interface SaleItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface SalesManagementProps {
  onSuccess: () => void;
}

export default function SalesManagement({ onSuccess }: SalesManagementProps) {
  const { profile } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchProducts();
  }, []);

  const fetchCustomers = async () => {
    if (!profile?.shop_id) return;

    const { data } = await supabase
      .from('customers')
      .select('id, full_name, phone_number')
      .eq('shop_id', profile.shop_id)
      .order('created_at', { ascending: false });

    if (data) setCustomers(data);
  };

  const fetchProducts = async () => {
    if (!profile?.shop_id) return;

    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', profile.shop_id);

    if (data) setProducts(data);
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone_number.includes(searchQuery)
  );

  const addSaleItem = () => {
    if (!selectedProduct || !quantity) {
      setError('Please select a product and enter quantity');
      return;
    }

    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const qty = parseFloat(quantity);
    const total = qty * Number(product.unit_price);

    setSaleItems([
      ...saleItems,
      {
        product_id: product.id,
        product_name: `${product.category} - ${product.type} (${product.unit})`,
        quantity: qty,
        unit_price: Number(product.unit_price),
        total,
      },
    ]);

    setSelectedProduct('');
    setQuantity('');
    setError('');
  };

  const removeSaleItem = (index: number) => {
    setSaleItems(saleItems.filter((_, i) => i !== index));
  };

  const totalAmount = saleItems.reduce((sum, item) => sum + item.total, 0);
  const paidAmountNum = parseFloat(paidAmount) || 0;
  const remainingAmount = totalAmount - paidAmountNum;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }

    if (saleItems.length === 0) {
      setError('Please add at least one product');
      return;
    }

    if (paidAmountNum > totalAmount) {
      setError('Paid amount cannot exceed total amount');
      return;
    }

    setLoading(true);

    try {
      const status = remainingAmount === 0 ? 'paid' : 'partial';

      const { data: saleData, error: saleError } = await supabase
        .from('sales')
        .insert({
          shop_id: profile?.shop_id!,
          customer_id: selectedCustomer.id,
          total_amount: totalAmount,
          paid_amount: paidAmountNum,
          remaining_amount: remainingAmount,
          status,
        })
        .select()
        .single();

      if (saleError) throw saleError;

      const saleItemsData = saleItems.map((item) => ({
        sale_id: saleData.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total,
      }));

      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItemsData);

      if (itemsError) throw itemsError;

      if (paidAmountNum > 0) {
        const { error: paymentError } = await supabase.from('payments').insert({
          sale_id: saleData.id,
          shop_id: profile?.shop_id!,
          amount: paidAmountNum,
        });

        if (paymentError) throw paymentError;
      }

      const message =
        remainingAmount > 0
          ? `Sale recorded. Customer paid ${paidAmountNum.toFixed(2)} ETB, remaining ${remainingAmount.toFixed(2)} ETB.`
          : 'Sale recorded successfully. Payment completed.';

      setSuccess(message);
      setSelectedCustomer(null);
      setSaleItems([]);
      setPaidAmount('');
      setSearchQuery('');
      onSuccess();

      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record sale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-bold mb-6">New Sale</h2>

      {success && (
        <div className="bg-green-100 text-green-800 p-3 rounded-md mb-4">{success}</div>
      )}

      {error && (
        <div className="bg-red-100 text-red-800 p-3 rounded-md mb-4">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Select Customer</label>
          <div className="relative mb-2">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {selectedCustomer ? (
            <div className="bg-blue-50 p-3 rounded-md">
              <p className="font-medium">{selectedCustomer.full_name}</p>
              <p className="text-sm text-gray-600">{selectedCustomer.phone_number}</p>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="text-red-600 text-sm mt-1"
              >
                Change customer
              </button>
            </div>
          ) : searchQuery && filteredCustomers.length > 0 ? (
            <div className="border rounded-md max-h-48 overflow-y-auto">
              {filteredCustomers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(customer);
                    setSearchQuery('');
                  }}
                  className="w-full text-left p-3 hover:bg-gray-50 border-b"
                >
                  <p className="font-medium">{customer.full_name}</p>
                  <p className="text-sm text-gray-600">{customer.phone_number}</p>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Add Products</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.category} - {product.type} ({product.unit}) - {Number(product.unit_price).toFixed(2)} ETB
                </option>
              ))}
            </select>

            <input
              type="number"
              step="0.01"
              placeholder="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              type="button"
              onClick={addSaleItem}
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          {saleItems.length > 0 && (
            <div className="border rounded-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-2 px-3 text-sm">Product</th>
                    <th className="text-left py-2 px-3 text-sm">Qty</th>
                    <th className="text-left py-2 px-3 text-sm">Price</th>
                    <th className="text-left py-2 px-3 text-sm">Total</th>
                    <th className="text-left py-2 px-3 text-sm"></th>
                  </tr>
                </thead>
                <tbody>
                  {saleItems.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="py-2 px-3 text-sm">{item.product_name}</td>
                      <td className="py-2 px-3 text-sm">{item.quantity}</td>
                      <td className="py-2 px-3 text-sm">{item.unit_price.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sm">{item.total.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sm">
                        <button
                          type="button"
                          onClick={() => removeSaleItem(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {saleItems.length > 0 && (
          <div className="bg-gray-50 p-4 rounded-md space-y-3">
            <div className="flex justify-between">
              <span className="font-medium">Total Amount:</span>
              <span className="font-bold">{totalAmount.toFixed(2)} ETB</span>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Paid Amount (ETB)</label>
              <input
                type="number"
                step="0.01"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {paidAmount && (
              <div className="flex justify-between">
                <span className="font-medium">Remaining Amount:</span>
                <span className={`font-bold ${remainingAmount > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                  {remainingAmount.toFixed(2)} ETB
                </span>
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !selectedCustomer || saleItems.length === 0}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Recording...' : 'Record Sale'}
        </button>
      </form>
    </div>
  );
}
