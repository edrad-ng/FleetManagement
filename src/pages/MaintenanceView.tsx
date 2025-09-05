import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/maintenance`;

interface MaintenanceRecord {
  id: number;
  vehicleId: number;
  maintenanceDate: string;
  description: string;
  cost: number;
  serviceProvider: string;
  mileage: number;
  nextMaintenanceDate: string;
  status: string;
}


const emptyMaintenance: Omit<MaintenanceRecord, 'id'> = {
  vehicleId: 0,
  maintenanceDate: '',
  description: '',
  cost: 0,
  serviceProvider: '',
  mileage: 0,
  nextMaintenanceDate: '',
  status: '',
};

const MaintenanceView = () => {
  const { isAuthenticated } = useAuth();
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [vehicles, setVehicles] = useState<{ id: number; registrationNumber: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  // Removed unused setVehicleSearch and all vehicleSearch filtering logic

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/vehicles`).then(res => res.json()),
    ])
      .then(([data, vehs]) => {
        setMaintenanceRecords(data);
        setVehicles(vehs.map((v: any) => ({ id: v.id, registrationNumber: v.registrationNumber })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des entretiens');
        setLoading(false);
      });
  }, []);

  const handleEdit = (id: number) => {
    setEditingId(id);
  };

  const handleClose = () => {
    setEditingId(null);
    setAdding(false);
  };

  const handleSave = async (updatedData: MaintenanceRecord) => {
    try {
      const payload = {
        vehicleId: updatedData.vehicleId,
        maintenanceDate: updatedData.maintenanceDate,
        description: updatedData.description,
        cost: updatedData.cost,
        serviceProvider: updatedData.serviceProvider,
        mileage: updatedData.mileage,
        nextMaintenanceDate: updatedData.nextMaintenanceDate,
        status: updatedData.status,
      };
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      setMaintenanceRecords(maintenanceRecords.map(m =>
        m.id === editingId ? updated : m
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification de l\'entretien');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<MaintenanceRecord, 'id'>) => {
    try {
      const payload = {
        vehicleId: newData.vehicleId,
        maintenanceDate: newData.maintenanceDate,
        description: newData.description,
        cost: newData.cost,
        serviceProvider: newData.serviceProvider,
        mileage: newData.mileage,
        nextMaintenanceDate: newData.nextMaintenanceDate,
        status: newData.status,
      };
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setMaintenanceRecords([...maintenanceRecords, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout de l\'entretien');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setMaintenanceRecords(maintenanceRecords.filter(m => m.id !== id));
    } catch {
      setError('Erreur lors de la suppression de l\'entretien');
    }
  };

  const editingMaintenance = maintenanceRecords.find(m => m.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Suivi Entretien</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter un entretien
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {maintenanceRecords.map(m => (
            <EditableCard key={m.id} onEdit={() => handleEdit(m.id)}>
              <div className="text-xl font-semibold mb-2">{vehicles.find(v => v.id === m.vehicleId)?.registrationNumber || m.vehicleId}</div>
              <div className="mb-1">Date : <span className="font-medium">{m.maintenanceDate}</span></div>
              <div className="mb-1">Description : <span className="font-medium">{m.description}</span></div>
              <div className="mb-1">Coût : <span className="font-medium">{m.cost} €</span></div>
              <div className="mb-1">Prestataire : <span className="font-medium">{m.serviceProvider}</span></div>
              <div className="mb-1">Kilométrage : <span className="font-medium">{m.mileage}</span></div>
              <div className="mb-1">Prochain entretien : <span className="font-medium">{m.nextMaintenanceDate}</span></div>
              <div className="mb-1">Statut : <span className="font-medium">{m.status}</span></div>
              <button onClick={() => handleDelete(m.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingMaintenance && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier l'Entretien"
          data={editingMaintenance}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'maintenanceDate', label: 'Date', type: 'date' },
            { name: 'description', label: 'Description', type: 'text' },
            { name: 'cost', label: 'Coût', type: 'number' },
            { name: 'serviceProvider', label: 'Prestataire', type: 'text' },
            { name: 'mileage', label: 'Kilométrage', type: 'number' },
            { name: 'nextMaintenanceDate', label: 'Prochain entretien', type: 'date' },
            { name: 'status', label: 'Statut', type: 'text' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter un entretien"
          data={emptyMaintenance}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'maintenanceDate', label: 'Date', type: 'date' },
            { name: 'description', label: 'Description', type: 'text' },
            { name: 'cost', label: 'Coût', type: 'number' },
            { name: 'serviceProvider', label: 'Prestataire', type: 'text' },
            { name: 'mileage', label: 'Kilométrage', type: 'number' },
            { name: 'nextMaintenanceDate', label: 'Prochain entretien', type: 'date' },
            { name: 'status', label: 'Statut', type: 'text' },
          ]}
        />
      )}
    </div>
  );
};

export default MaintenanceView;
