import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, LogOut, Store, Users } from 'lucide-react';
import CreateShopOwner from './CreateShopOwner';

interface Shop {
  id: string;
  name: string;
  created_at: string;
}

interface ShopOwner {
  id: string;
  username: string;
  shop_id: string;
  subscription_start: string | null;
  subscription_end: string | null;
  is_active: boolean;
  shops: { name: string };
}

export default function AdminDashboard() {
  const { signOut, profile } = useAuth();
  const [shops, setShops] = useState<Shop[]>([]);
  const [owners, setOwners] = useState<ShopOwner[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const [shopsResult, ownersResult] = await Promise.all([
      supabase.from('shops').select('*').order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('*, shops(name)')
        .eq('role', 'shop_owner')
        .order('created_at', { ascending: false }),
    ]);

    if (shopsResult.data) setShops(shopsResult.data);
    if (ownersResult.data) setOwners(ownersResult.data as ShopOwner[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSuccess = () => {
    setShowCreateForm(false);
    fetchData();
  };

  const toggleOwnerStatus = async (ownerId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: !currentStatus })
      .eq('id', ownerId);

    if (!error) {
      fetchData();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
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

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Store className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-3xl font-bold">{shops.length}</p>
                <p className="text-gray-600">Total Shops</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-3xl font-bold">{owners.length}</p>
                <p className="text-gray-600">Shop Owners</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Shop Owners</h2>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Create Shop Owner
            </button>
          </div>

          {showCreateForm && (
            <div className="mb-6">
              <CreateShopOwner onSuccess={handleCreateSuccess} />
            </div>
          )}

          {loading ? (
            <p className="text-gray-600">Loading...</p>
          ) : owners.length === 0 ? (
            <p className="text-gray-600">No shop owners yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-3 px-4">Username</th>
                    <th className="text-left py-3 px-4">Shop Name</th>
                    <th className="text-left py-3 px-4">Subscription</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {owners.map((owner) => (
                    <tr key={owner.id} className="border-b">
                      <td className="py-3 px-4">{owner.username}</td>
                      <td className="py-3 px-4">{owner.shops?.name || 'N/A'}</td>
                      <td className="py-3 px-4">
                        {owner.subscription_start && owner.subscription_end
                          ? `${owner.subscription_start} to ${owner.subscription_end}`
                          : 'No subscription'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            owner.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {owner.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => toggleOwnerStatus(owner.id, owner.is_active)}
                          className={`px-3 py-1 rounded text-sm ${
                            owner.is_active
                              ? 'bg-red-100 text-red-800 hover:bg-red-200'
                              : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                        >
                          {owner.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
