import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditModal from '../components/EditModal';

interface Rental {
  id: number;
  vehicleId: number;
  start: string;
  end: string;
  clientId: number;
  arrivalLocation?: string;
  depotReturnDate?: string;
  delayDays?: number;
  delayCauses?: string;
  comments?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/rentals`;

const emptyRental: Omit<Rental, 'id'> = {
  vehicleId: 0,
  start: '',
  end: '',
  clientId: 0,
};

import EditableCard from '../components/EditableCard';

const RentalsView = () => {
  const { isAuthenticated } = useAuth();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [vehicles, setVehicles] = useState<{ id: number; registrationNumber: string }[]>([]);
  const [clients, setClients] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  // Removed unused setClientSearch and all vehicleSearch filtering logic

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/vehicles`).then(res => res.json()),
      fetch(`${API_BASE_URL}/clients`).then(res => res.json()),
    ])
      .then(([rents, vehs, clis]) => {
        setRentals(rents.map((r: any) => ({
          id: r.id,
          vehicleId: r.vehicleId,
          start: r.start,
          end: r.end,
          clientId: r.clientId,
          arrivalLocation: r.arrivalLocation,
          depotReturnDate: r.depotReturnDate,
          delayDays: r.delayDays,
          delayCauses: r.delayCauses,
          comments: r.comments,
        })));
        setVehicles(vehs.map((v: any) => ({ id: v.id, registrationNumber: v.registrationNumber })));
        setClients(clis.map((c: any) => ({ id: c.id, name: c.name })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des locations, véhicules ou clients');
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

  const handleSave = async (updatedData: Rental) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: Number(updatedData.vehicleId),
          start: updatedData.start,
          end: updatedData.end,
          clientId: Number(updatedData.clientId),
          arrivalLocation: updatedData.arrivalLocation,
          depotReturnDate: updatedData.depotReturnDate,
          delayDays: updatedData.delayDays,
          delayCauses: updatedData.delayCauses,
          comments: updatedData.comments,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de la mise à jour');
      const updatedRental = await res.json();
      setRentals(rentals.map(rental => rental.id === updatedRental.id ? updatedRental : rental));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la mise à jour de la location');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<Rental, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: Number(newData.vehicleId),
          start: newData.start,
          end: newData.end,
          clientId: Number(newData.clientId),
          arrivalLocation: newData.arrivalLocation,
          depotReturnDate: newData.depotReturnDate,
          delayDays: newData.delayDays,
          delayCauses: newData.delayCauses,
          comments: newData.comments,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setRentals([...rentals, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout de la location');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setRentals(rentals.filter(rental => rental.id !== id));
    } catch {
      setError('Erreur lors de la suppression de la location');
    }
  };

  const editingRental = rentals.find(rental => rental.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Locations</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter une location
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {rentals.map((rental) => (
            <EditableCard key={rental.id} onEdit={() => handleEdit(rental.id)}>
              <div className="mb-1"><span className="font-bold">Client :</span> <span className="font-medium">{clients.find(c => c.id === rental.clientId)?.name || rental.clientId}</span></div>
              <div className="mb-1"><span className="font-bold">Immatriculation :</span> <span className="font-medium">{vehicles.find(v => v.id === rental.vehicleId)?.registrationNumber || 'Véhicule inconnu'}</span></div>
              <div className="mb-1"><span className="font-bold">Date de départ :</span> <span className="font-medium">{rental.start}</span></div>
              <div className="mb-1"><span className="font-bold">Date d'arrivée :</span> <span className="font-medium">{rental.end}</span></div>
              <div className="mb-1"><span className="font-bold">Lieu d'arrivée :</span> <span className="font-medium">{rental.arrivalLocation || '-'}</span></div>
              <div className="mb-1"><span className="font-bold">Date de retour au dépot :</span> <span className="font-medium">{rental.depotReturnDate || '-'}</span></div>
              <div className="mb-1"><span className="font-bold">Nombre de jours de retard :</span> <span className="font-medium">{rental.delayDays ?? '-'}</span></div>
              <div className="mb-1"><span className="font-bold">Causes du retard :</span> <span className="font-medium">{rental.delayCauses || '-'}</span></div>
              <div className="mb-1"><span className="font-bold">Commentaires :</span> <span className="font-medium">{rental.comments || '-'}</span></div>
              <button onClick={() => handleDelete(rental.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingRental && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier la Location"
          data={editingRental}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'start', label: 'Date de départ', type: 'date' },
            { name: 'end', label: 'Date d\'arrivée', type: 'date' },
            {
              name: 'clientId',
              label: 'Client',
              type: 'select',
              options: clients.map(c => ({ value: c.id, label: c.name })),
            },
            { name: 'arrivalLocation', label: 'Lieu d\'arrivée', type: 'text' },
            { name: 'depotReturnDate', label: 'Date de retour au dépot', type: 'date' },
            { name: 'delayDays', label: 'Nombre de jours de retard', type: 'number' },
            { name: 'delayCauses', label: 'Causes du retard', type: 'text' },
            { name: 'comments', label: 'Commentaires', type: 'text' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter une location"
          data={emptyRental}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'start', label: 'Date de départ', type: 'date' },
            { name: 'end', label: 'Date d\'arrivée', type: 'date' },
            {
              name: 'clientId',
              label: 'Client',
              type: 'select',
              options: clients.map(c => ({ value: c.id, label: c.name })),
            },
            { name: 'arrivalLocation', label: 'Lieu d\'arrivée', type: 'text' },
            { name: 'depotReturnDate', label: 'Date de retour au dépot', type: 'date' },
            { name: 'delayDays', label: 'Nombre de jours de retard', type: 'number' },
            { name: 'delayCauses', label: 'Causes du retard', type: 'text' },
            { name: 'comments', label: 'Commentaires', type: 'text' },
          ]}
        />
      )}
    </div>
  );
};

export default RentalsView;
