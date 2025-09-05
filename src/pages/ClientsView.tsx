import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Client {
  id: number;
  name: string;
  contact: string;
  phone: string;
  vehicle?: {
    id: number;
    registrationNumber: string;
    type?: string;
    location?: string;
    comments?: string;
  };
}

const API_URL = `${API_BASE_URL}/clients`;

const emptyClient: Omit<Client, 'id'> = {
  name: '',
  contact: '',
  phone: '',
};

const ClientsView = () => {
  const { isAuthenticated } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        setClients(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des clients');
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

  const handleAddSave = async (newData: Omit<Client, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setClients([...clients, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout du client');
    }
  };

  const handleSave = async (updatedData: Client) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updatedClient = await res.json();
      setClients(clients.map(client =>
        client.id === editingId ? updatedClient : client
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification du client');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setClients(clients.filter(client => client.id !== id));
    } catch {
      setError('Erreur lors de la suppression du client');
    }
  };

  const editingClient = clients.find(client => client.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Suivi Clients</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter un client
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {clients.map(client => (
            <EditableCard key={client.id} onEdit={() => handleEdit(client.id)}>
              <div className="text-xl font-semibold mb-2">{client.name}</div>
              {/* {client.vehicle?.registrationNumber && (
                <div className="mb-1">Immatriculation : <span className="font-medium">{client.vehicle.registrationNumber}</span></div>
              )} */}
              <div className="mb-1">Contact : <span className="font-medium">{client.contact}</span></div>
              <div className="mb-1">Téléphone : <span className="font-medium">{client.phone}</span></div>
              {client.vehicle && (
                <div>
                  <div>Immatriculation : <span className="font-medium">{client.vehicle.registrationNumber}</span></div>
                  <div>Type : <span className="font-medium">{client.vehicle.type || '-'}</span></div>
                  <div>Lieu du véhicule : <span className="font-medium">{client.vehicle.location || '-'}</span></div>
                  <div>Commentaires : <span className="font-medium">{client.vehicle.comments || '-'}</span></div>
                </div>
              )}
              <button onClick={() => handleDelete(client.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingClient && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier le Client"
          data={editingClient}
          fields={[
            { name: 'name', label: 'Nom', type: 'text' },
            { name: 'contact', label: 'Contact', type: 'text' },
            { name: 'phone', label: 'Téléphone', type: 'text' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter un client"
          data={emptyClient}
          fields={[
            { name: 'name', label: 'Nom', type: 'text' },
            { name: 'contact', label: 'Contact', type: 'text' },
            { name: 'phone', label: 'Téléphone', type: 'text' },
          ]}
        />
      )}
    </div>
  );
};

export default ClientsView;
