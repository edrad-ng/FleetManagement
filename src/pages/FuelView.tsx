import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface FuelRecord {
  id: number;
  vehicleId: number;
  fuelDate: string;
  liters: number;
  costPerLiter: number;
  totalCost: number;
  mileage: number;
  fuelType: string;
  station: string;
}

const API_URL = `${API_BASE_URL}/fuel`;

const emptyFuel: Omit<FuelRecord, 'id'> = {
  vehicleId: 0,
  fuelDate: '',
  liters: 0,
  costPerLiter: 0,
  totalCost: 0,
  mileage: 0,
  fuelType: '',
  station: '',
};

const FuelView = () => {
  const { isAuthenticated } = useAuth();
  const [fuelRecords, setFuelRecords] = useState<FuelRecord[]>([]);
  const [vehicles, setVehicles] = useState<{ id: number; registrationNumber: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/vehicles`).then(res => res.json()),
    ])
      .then(([fuelData, vehicleData]) => {
        setFuelRecords(fuelData);
        setVehicles(vehicleData.map((v: any) => ({ id: v.id, registrationNumber: v.registrationNumber })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des carburants ou véhicules');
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
  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<FuelRecord, 'id'>) => {
    try {
      const totalCost = newData.liters * newData.costPerLiter;
      const payload = {
        vehicleId: Number(newData.vehicleId),
        fuelDate: newData.fuelDate,
        liters: newData.liters,
        costPerLiter: newData.costPerLiter,
        totalCost,
        mileage: newData.mileage,
        fuelType: newData.fuelType,
        station: newData.station,
      };
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setFuelRecords([...fuelRecords, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout du carburant');
    }
  };

  const handleSave = async (updatedData: FuelRecord) => {
    try {
      const totalCost = updatedData.liters * updatedData.costPerLiter;
      const payload = {
        vehicleId: Number(updatedData.vehicleId),
        fuelDate: updatedData.fuelDate,
        liters: updatedData.liters,
        costPerLiter: updatedData.costPerLiter,
        totalCost,
        mileage: updatedData.mileage,
        fuelType: updatedData.fuelType,
        station: updatedData.station,
      };
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updatedFuel = await res.json();
      setFuelRecords(fuelRecords.map(fuel =>
        fuel.id === editingId ? updatedFuel : fuel
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification du carburant');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setFuelRecords(fuelRecords.filter(fuel => fuel.id !== id));
    } catch {
      setError('Erreur lors de la suppression du carburant');
    }
  };

  const editingFuel = fuelRecords.find(fuel => fuel.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Suivi Carburant</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter un carburant
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {fuelRecords.map(fuel => (
            <EditableCard key={fuel.id} onEdit={() => handleEdit(fuel.id)}>
              <div className="text-xl font-semibold mb-2">
                {vehicles.find(v => v.id === fuel.vehicleId)?.registrationNumber || 'Véhicule inconnu'}
              </div>
              <div className="mb-1">Date : <span className="font-medium">{fuel.fuelDate}</span></div>
              <div className="mb-1">Litres : <span className="font-medium">{fuel.liters}</span></div>
              <div className="mb-1">Type : <span className="font-medium">{fuel.fuelType}</span></div>
              <div className="mb-1">Station : <span className="font-medium">{fuel.station}</span></div>
              <div className="mb-1">Coût/Litre : <span className="font-medium">{fuel.costPerLiter} €</span></div>
              <div className="mb-1">Coût Total : <span className="font-medium">{fuel.totalCost} €</span></div>
              <div className="mb-1">Kilométrage : <span className="font-medium">{fuel.mileage}</span></div>
              <button onClick={() => handleDelete(fuel.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingFuel && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier le Carburant"
          data={editingFuel}
          fields={[
            { name: 'vehicleId', label: 'Véhicule', type: 'select', options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })) },
            { name: 'fuelDate', label: 'Date', type: 'date' },
            { name: 'liters', label: 'Litres', type: 'number' },
            { name: 'costPerLiter', label: 'Coût/Litre', type: 'number' },
            { name: 'mileage', label: 'Kilométrage', type: 'number' },
            { name: 'fuelType', label: 'Type', type: 'text' },
            { name: 'station', label: 'Station', type: 'text' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter un carburant"
          data={emptyFuel}
          fields={[
            { name: 'vehicleId', label: 'Véhicule', type: 'select', options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })) },
            { name: 'fuelDate', label: 'Date', type: 'date' },
            { name: 'liters', label: 'Litres', type: 'number' },
            { name: 'costPerLiter', label: 'Coût/Litre', type: 'number' },
            { name: 'mileage', label: 'Kilométrage', type: 'number' },
            { name: 'fuelType', label: 'Type', type: 'text' },
            { name: 'station', label: 'Station', type: 'text' },
          ]}
        />
      )}
    </div>
  );
};

export default FuelView;
