import { BrowserRouter as Router, Routes, Route } from 'react-router';
import './index.css';
import './App.css';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import VehiclesOverview from './pages/VehiclesOverview';
import VehicleDetailsView from './pages/VehicleDetailsView';
import FuelView from './pages/FuelView';
import ClientsView from './pages/ClientsView';
import DriversView from './pages/DriversView';
import MaintenanceView from './pages/MaintenanceView';
import BillingView from './pages/BillingView';
import DocumentsView from './pages/DocumentsView';
import ExpensesView from './pages/ExpensesView';
import RentalsView from './pages/RentalsView';
import InvoicesView from './pages/InvoicesView';
import LoginPage from './pages/LoginPage';
import { AuthProvider } from './contexts/AuthContext';
import AdminUsersView from './pages/AdminUsersView';
import ProfileView from './pages/ProfileView';
import RentalQuotesView from './pages/RentalQuotesView';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<Dashboard />} />
            <Route path="/fuel" element={<FuelView />} />
            <Route path="/clients" element={<ClientsView />} />
            <Route path="/drivers" element={<DriversView />} />
            <Route path="/maintenance" element={<MaintenanceView />} />
            <Route path="/billing" element={<BillingView />} />
            <Route path="/fleet" element={<VehiclesOverview />} />
            <Route path="/vehicles/:id" element={<VehicleDetailsView />} />
            <Route path="/documents" element={<DocumentsView />} />
            <Route path="/expenses" element={<ExpensesView />} />
            <Route path="/rentals" element={<RentalsView />} />
            <Route path="/invoices" element={<InvoicesView />} />
            <Route path="/admin-users" element={<AdminUsersView />} />
            <Route path='/profile' element={<ProfileView />} />
            <Route path='/rentalquotes' element={<RentalQuotesView />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </Router>
  );
}

export default App;
