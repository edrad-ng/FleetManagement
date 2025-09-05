import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Driver {
  id: number;
  firstName: string;
  lastName: string;
  licenseNumber?: string;
  phoneNumber?: string;
}

const API_URL = `${API_BASE_URL}/drivers`;

const emptyDriver: Omit<Driver, 'id'> = {
  firstName: '',
  lastName: '',
  licenseNumber: '',
  phoneNumber: '',
};

const DriversView = () => {
  const { isAuthenticated } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        setDrivers(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des chauffeurs');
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

  const handleAddSave = async (newData: Omit<Driver, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setDrivers([...drivers, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout du chauffeur');
    }
  };

  const handleSave = async (updatedData: Driver) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updatedDriver = await res.json();
      setDrivers(drivers.map(driver =>
        driver.id === editingId ? updatedDriver : driver
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification du chauffeur');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setDrivers(drivers.filter(driver => driver.id !== id));
    } catch {
      setError('Erreur lors de la suppression du chauffeur');
    }
  };

  const editingDriver = drivers.find(driver => driver.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Suivi Chauffeurs</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter un chauffeur
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {drivers.map(driver => (
            <EditableCard key={driver.id} onEdit={() => handleEdit(driver.id)}>
              <div className="text-xl font-semibold mb-2">{driver.firstName} {driver.lastName}</div>
              <div className="mb-1">Permis : <span className="font-medium">{driver.licenseNumber || 'N/A'}</span></div>
              <div className="mb-1">Téléphone : <span className="font-medium">{driver.phoneNumber || 'N/A'}</span></div>
              <button onClick={() => handleDelete(driver.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingDriver && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier le Chauffeur"
          data={editingDriver}
          fields={[
            { name: 'firstName', label: 'Prénom', type: 'text' },
            { name: 'lastName', label: 'Nom', type: 'text' },
            { name: 'licenseNumber', label: 'Numéro de permis', type: 'text' },
            { name: 'phoneNumber', label: 'Téléphone', type: 'text' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter un chauffeur"
          data={emptyDriver}
          fields={[
            { name: 'firstName', label: 'Prénom', type: 'text' },
            { name: 'lastName', label: 'Nom', type: 'text' },
            { name: 'licenseNumber', label: 'Numéro de permis', type: 'text' },
            { name: 'phoneNumber', label: 'Téléphone', type: 'text' },
          ]}
        />
      )}
    </div>
  );
};

export default DriversView;
