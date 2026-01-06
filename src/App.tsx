import { useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import ShopOwnerDashboard from './components/ShopOwnerDashboard';

function App() {
  const { user, profile, loading } = useAuth();
  // console.log('USER:', user);
  // console.log('PROFILE:', profile);
  console.log('ROLE:', profile?.role);
  // console.log('IS SUPER ADMIN:', profile?.role === 'super_admin');
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user || !profile) {
    return <Login />;
  }

  if (profile.role === 'super_admin') {
    return <AdminDashboard />;
  }

  if (profile.role === 'shop_owner') {
    return <ShopOwnerDashboard />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <p>Invalid user role</p>
    </div>
  );
}

export default App;
