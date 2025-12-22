// components/ProtectedRoute.jsx
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const { user } = useSelector((s) => s.user);

  if (!user) {
    // 👇 si no hay usuario autenticado, redirige al login
    return <Navigate to="/login" replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};