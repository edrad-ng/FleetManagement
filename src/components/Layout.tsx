import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

interface LayoutProps {
  children: ReactNode;
}

const navLinks = [
  { to: '/fuel', label: 'Carburant' },
  { to: '/clients', label: 'Clients' },
  { to: '/drivers', label: 'Chauffeurs' },
  { to: '/maintenance', label: 'Entretien' },
  { to: '/billing', label: 'Facturation' },
  { to: '/fleet', label: 'Véhicules' },
  { to: '/documents', label: 'Documents Administratifs' },
  { to: '/expenses', label: 'Dépenses' },
  { to: '/rentals', label: 'Location' },
  { to: '/invoices', label: 'Factures' },
  // Removed adminOnly Utilisateurs from navbar
];

const Layout = ({ children }: LayoutProps) => {
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const updateSpacer = () => {
      const nav = document.querySelector('nav');
      const spacer = document.getElementById('navbar-spacer');
      if (nav && spacer) {
        spacer.style.height = nav.offsetHeight + 'px';
      }
    };
    updateSpacer();
    window.addEventListener('resize', updateSpacer);
    return () => window.removeEventListener('resize', updateSpacer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="fixed top-0 left-0 right-0 bg-gray-900/70 text-white shadow-lg z-50 backdrop-blur-md border-b border-gray-800">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <Link to="/" className="font-bold text-2xl tracking-wide drop-shadow-lg">🚚 Fleet Management</Link>
          <div className="flex flex-wrap gap-2 items-center">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="px-2 py-2 font-semibold tracking-wide text-gray-100 hover:text-blue-400 transition-colors duration-200"
                style={{ fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '1rem' }}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <button
                onClick={logout}
                className="ml-4 px-4 py-2 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg shadow hover:from-red-600 hover:to-red-800 transition-colors font-semibold"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow hover:from-blue-600 hover:to-blue-800 transition-colors font-semibold"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>
      {/* Spacer to match navbar height dynamically */}
      <div id="navbar-spacer" className="w-full" aria-hidden="true"></div>
      <main className="flex-1 flex flex-col items-center justify-center px-2 bg-gray-50 w-full" style={{marginTop: 0}}>
        {children}
      </main>
    </div>
  );
};

export default Layout;
