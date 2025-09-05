import { useState, useEffect } from 'react';
// Removed unused EditableCard and Link imports
import EditModal from '../components/EditModal';
import { useAuth } from '../contexts/AuthContext';
import TruckCard from '../components/SingleVehicleCardTailwind';
import Modal from '../components/Modal';

interface Driver {
  id: number;
  firstName: string;
  lastName: string;
  licenseNumber?: string;
  phoneNumber?: string;
}

interface MaintenanceRecord {
  id: number;
  vehicleId: number;
  maintenanceDate: string;
  nextMaintenanceDate: string;
  // ...other fields...
}

interface VehicleType {
  id: number;
  name: string;
}

interface Vehicle {
  id: number;
  registrationNumber: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  status: string;
  currentMileage: number;
  fuelMaxCapacity: number;
  currentFuelLevel: number;
  driverId?: number;
  driver?: Driver;
  fuelRecords?: { liters: number }[];
  maintenanceRecords?: MaintenanceRecord[];
  assignedTo?: string;
  vehicleTypeId?: number;
  vehicleType?: VehicleType;
}

interface Rental {
  id: number;
  vehicleId: number;
  start: string;
  end: string;
  clientId: number;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/vehicles`;
const DRIVERS_URL = `${API_BASE_URL}/drivers`;

const emptyVehicle: Omit<Vehicle, 'id'> = {
  registrationNumber: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
  status: 'Disponible',
  currentMileage: 0,
  fuelMaxCapacity: 0,
  currentFuelLevel: 0,
  driverId: undefined,
};

const VEHICLE_TYPES_URL = `${API_BASE_URL}/vehicletypes`;

const VehiclesOverview = () => {
  const { isAuthenticated } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [clients, setClients] = useState<{ id: number; name: string }[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [editingType, setEditingType] = useState<VehicleType | null>(null);
  const [newTypeName, setNewTypeName] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(DRIVERS_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/rentals`).then(res => res.json()),
      fetch(`${API_BASE_URL}/clients`).then(res => res.json()),
      fetch(VEHICLE_TYPES_URL).then(res => res.json())
    ])
      .then(([vehicleData, driverData, rentalData, clientData, typeData]) => {
        setVehicles(vehicleData);
        setDrivers(driverData);
        setRentals(rentalData);
        setClients(clientData);
        setVehicleTypes(typeData);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des véhicules, chauffeurs, locations, clients ou types');
        setLoading(false);
      });
  }, []);
  // Vehicle type CRUD
  const handleAddType = async () => {
    if (!newTypeName.trim()) return;
    try {
      const res = await fetch(VEHICLE_TYPES_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTypeName })
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout du type');
      const created = await res.json();
      setVehicleTypes([...vehicleTypes, created]);
      setNewTypeName('');
    } catch {
      setError('Erreur lors de l\'ajout du type');
    }
  };

  const handleEditType = (type: VehicleType) => {
    setEditingType(type);
    setNewTypeName(type.name);
  };

  const handleSaveType = async () => {
    if (!editingType || !newTypeName.trim()) return;
    try {
      const res = await fetch(`${VEHICLE_TYPES_URL}/${editingType.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingType, name: newTypeName })
      });
      if (!res.ok) throw new Error('Erreur lors de la modification du type');
      const updated = await res.json();
      setVehicleTypes(vehicleTypes.map(t => t.id === updated.id ? updated : t));
      setEditingType(null);
      setNewTypeName('');
    } catch {
      setError('Erreur lors de la modification du type');
    }
  };

  const handleDeleteType = async (id: number) => {
    try {
      const res = await fetch(`${VEHICLE_TYPES_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression du type');
      setVehicleTypes(vehicleTypes.filter(t => t.id !== id));
    } catch {
      setError('Erreur lors de la suppression du type');
    }
  };

  const handleEdit = (id: number) => {
    setEditingId(id);
  };

  const handleClose = () => {
    setEditingId(null);
    setAdding(false);
  };

  const handleSave = async (updatedData: Vehicle) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updatedVehicle = await res.json();
      setVehicles(vehicles.map(vehicle =>
        vehicle.id === editingId ? updatedVehicle : vehicle
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification du véhicule');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<Vehicle, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setVehicles([...vehicles, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout du véhicule');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setVehicles(vehicles.filter(vehicle => vehicle.id !== id));
    } catch {
      setError('Erreur lors de la suppression du véhicule');
    }
  };

  const editingVehicle = vehicles.find(vehicle => vehicle.id === editingId);

  // Helper to get fuel level percentage
  const getFuelLevel = (vehicle: Vehicle) => {
    if (!vehicle.currentFuelLevel || !vehicle.fuelMaxCapacity) return 0;
    return Math.round((vehicle.currentFuelLevel / vehicle.fuelMaxCapacity) * 100);
  };

  // Helper to get driver name and details
  const getDriverDetails = (vehicle: Vehicle) => {
    if (vehicle.driver) {
      return [`${vehicle.driver.firstName} ${vehicle.driver.lastName}`, ` ${vehicle.driver.licenseNumber || 'N/A'}`, ` ${vehicle.driver.phoneNumber || 'N/A'}`];
    }
    const driver = drivers.find(d => d.id === vehicle.driverId);
    return driver ? [`${driver.firstName} ${driver.lastName}`, ` ${driver.licenseNumber || 'N/A'}`, ` ${driver.phoneNumber || 'N/A'}`] : ['Aucun chauffeur', '', ''];
  };

  // Helper to get last maintenance and next service dates
  const getLastMaintenance = (vehicle: Vehicle) => {
    if (!vehicle.maintenanceRecords || vehicle.maintenanceRecords.length === 0) return 'Aucune';
    // Get the latest maintenanceDate
    const latest = vehicle.maintenanceRecords.reduce((prev, curr) =>
      new Date(curr.maintenanceDate) > new Date(prev.maintenanceDate) ? curr : prev
    );
    return latest.maintenanceDate;
  };

  const getNextService = (vehicle: Vehicle) => {
    if (!vehicle.maintenanceRecords || vehicle.maintenanceRecords.length === 0) return 'Aucune';
    // Get the latest nextMaintenanceDate
    const latest = vehicle.maintenanceRecords.reduce((prev, curr) =>
      new Date(curr.nextMaintenanceDate) > new Date(prev.nextMaintenanceDate) ? curr : prev
    );
    return latest.nextMaintenanceDate;
  };

  const getAssignedClient = (vehicle: Vehicle, rentals: Rental[], clients: { id: number; name: string }[]) => {
    // Find the latest rental for this vehicle
    const activeRental = rentals.filter(r => r.vehicleId === vehicle.id).sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime())[0];
    if (activeRental) {
      const client = clients.find(c => c.id === activeRental.clientId);
      return client ? client.name : '';
    }
    return '';
  };

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-center flex-1">Véhicules Actifs</h2>
        <div className="flex gap-2">
          {isAuthenticated && (
            <>
              <button
                onClick={handleAdd}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Ajouter un véhicule
              </button>
              <button
                onClick={() => setShowTypeModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Gérer les types
              </button>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-20">
        {vehicles.map(vehicle => {
          const [driverName, driverLicense, _] = getDriverDetails(vehicle);
          const assignedTo = getAssignedClient(vehicle, rentals, clients);
          const typeName = vehicle.vehicleType?.name || (vehicleTypes.find(t => t.id === vehicle.vehicleTypeId)?.name) || 'Non défini';
          return(
        <TruckCard
            key={vehicle.id}
            id={`${vehicle.brand} ${vehicle.model} (${vehicle.registrationNumber})`}
            type={typeName}
            driverIdentity={driverName}
            driverLicense={driverLicense}
            fuelLevel={getFuelLevel(vehicle)}
            lastMaintenance={getLastMaintenance(vehicle)}
            nextService={getNextService(vehicle)}
            status={vehicle.status}
            assignedTo={assignedTo}
            onDelete={() => handleDelete(vehicle.id)}
            onEdit={() => handleEdit(vehicle.id)}
            detailsLink={`/vehicles/${vehicle.id}`}
          />);
        })}
      </div>
      {editingVehicle && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier le Véhicule"
          data={editingVehicle}
          fields={[
            { name: 'registrationNumber', label: 'Immatriculation', type: 'text' },
            { name: 'brand', label: 'Marque', type: 'text' },
            { name: 'model', label: 'Modèle', type: 'text' },
            { name: 'year', label: 'Année', type: 'number' },
            { name: 'color', label: 'Couleur', type: 'text' },
            { name: 'status', label: 'Statut', type: 'text' },
            { name: 'currentMileage', label: 'Kilométrage', type: 'number' },
            { name: 'fuelMaxCapacity', label: 'Capacité max carburant (L)', type: 'number' },
            {
              name: 'vehicleTypeId',
              label: 'Type de véhicule',
              type: 'select',
              options: vehicleTypes.map(t => ({ value: t.id, label: t.name }))
            },
            {
              name: 'driverId',
              label: 'Chauffeur',
              type: 'select',
              options: drivers.map(d => ({ value: d.id, label: `${d.firstName} ${d.lastName}` }))
            },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter un véhicule"
          data={emptyVehicle}
          fields={[
            { name: 'registrationNumber', label: 'Immatriculation', type: 'text' },
            { name: 'brand', label: 'Marque', type: 'text' },
            { name: 'model', label: 'Modèle', type: 'text' },
            { name: 'year', label: 'Année', type: 'number' },
            { name: 'color', label: 'Couleur', type: 'text' },
            { name: 'status', label: 'Statut', type: 'text' },
            { name: 'currentMileage', label: 'Kilométrage', type: 'number' },
            { name: 'fuelMaxCapacity', label: 'Capacité max carburant (L)', type: 'number' },
            {
              name: 'vehicleTypeId',
              label: 'Type de véhicule',
              type: 'select',
              options: vehicleTypes.map(t => ({ value: t.id, label: t.name }))
            },
            {
              name: 'driverId',
              label: 'Chauffeur',
              type: 'select',
              options: drivers.map(d => ({ value: d.id, label: `${d.firstName} ${d.lastName}` }))
            },
          ]}
        />
      )}
      {/* Vehicle Types Modal */}
      {showTypeModal && (
        <Modal isOpen={true} onClose={() => { setShowTypeModal(false); setEditingType(null); setNewTypeName(''); }} title="Gérer les types de véhicules">
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTypeName}
                onChange={e => setNewTypeName(e.target.value)}
                placeholder="Nom du type"
                className="border px-2 py-1 rounded"
              />
              {editingType ? (
                <>
                  <button className="bg-green-600 text-white px-3 py-1 rounded" onClick={handleSaveType}>Enregistrer</button>
                  <button className="bg-gray-400 text-white px-3 py-1 rounded" onClick={() => { setEditingType(null); setNewTypeName(''); }}>Annuler</button>
                </>
              ) : (
                <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleAddType}>Ajouter</button>
              )}
            </div>
            <table className="w-full border mt-2">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2">Nom</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicleTypes.map(type => (
                  <tr key={type.id}>
                    <td className="p-2">{type.name}</td>
                    <td className="p-2 flex gap-2">
                      <button className="bg-yellow-500 text-white px-2 py-1 rounded" onClick={() => handleEditType(type)}>Modifier</button>
                      <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleDeleteType(type.id)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default VehiclesOverview;
