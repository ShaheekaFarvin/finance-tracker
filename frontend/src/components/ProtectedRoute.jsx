import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

// Only logged-in users can open the wrapped page
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/welcome" replace />;
}