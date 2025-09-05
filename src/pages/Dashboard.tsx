// Removed Bootstrap imports, using Tailwind CSS
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaGasPump, 
  FaUsers, 
  FaUserTie, 
  FaTools, 
  FaFileInvoiceDollar,
  FaCar,
  FaFileAlt,
  FaMoneyBillWave,
  FaKey,
  FaReceipt
} from 'react-icons/fa';

const DashboardTile = ({ title, path, icon: Icon }: { 
  title: string;
  path: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}) => {
  const navigate = useNavigate();
  return (
    <div
      className="bg-white border border-gray-200/20 rounded-xl shadow-lg shadow-gray-400/10 flex flex-col items-center justify-center aspect-square p-6 cursor-pointer transition-transform transition-colors duration-700 hover:scale-105 hover:bg-gradient-to-br hover:from-blue-50 hover:via-purple-50 hover:to-green-50"
      style={{ backdropFilter: 'blur(6px)', transition: 'background 0.7s cubic-bezier(0.4,0,0.2,1)' }}
      onClick={() => navigate(path)}
    >
      <Icon size={40} className="mb-3 text-blue-600" />
      <div className="text-lg font-semibold text-center" style={{color: 'rgba(30,30,30,0.85)', textShadow: '0 1px 8px rgba(255,255,255,0.5)'}}>{title}</div>
    </div>
  );
};

//absolute inset-0 bg-gradient-to-r from-blue-800/60 to-green-700/50 backdrop-blur-sm" />

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const tiles = [
  { title: 'Carburant', path: '/fuel', icon: FaGasPump },
  { title: 'Clients', path: '/clients', icon: FaUsers },
  { title: 'Chauffeurs', path: '/drivers', icon: FaUserTie },
  { title: 'Entretien Vehicule', path: '/maintenance', icon: FaTools },
  { title: 'Facturation', path: '/billing', icon: FaFileInvoiceDollar },
  { title: 'Véhicules', path: '/fleet', icon: FaCar },
  { title: 'Documents Administratifs', path: '/documents', icon: FaFileAlt },
  { title: 'Dépenses Véhicules', path: '/expenses', icon: FaMoneyBillWave },
  { title: 'Véhicules en Location', path: '/rentals', icon: FaKey },
  { title: 'Factures', path: '/invoices', icon: FaReceipt },
  { title: 'Devis Location', path: '/rentalquotes', icon: FaFileInvoiceDollar },
  { title: 'Mon Profil', path: '/profile', icon: FaUserTie },
  // Admin-only tile for user management
  // This will be conditionally rendered below
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] w-full bg-white">
      <div className="text-center mb-8 w-full">
        <h1 className="text-3xl font-bold mb-2">Gestion de Flotte</h1>
        <p className="text-gray-600 text-lg">
          Bienvenue dans votre système de gestion de flotte. Gérez efficacement vos véhicules, conducteurs, et toutes les opérations associées.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 w-full max-w-6xl px-2">
        {tiles.map((tile, index) => (
          <DashboardTile key={index} {...tile} />
        ))}
        {/* Admin-only tile after Mon Profil */}
        {isAuthenticated && user && user.role === 'administrator' && (
          <DashboardTile
            title="Gérer les utilisateurs"
            path="/admin-users"
            icon={FaUsers}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
