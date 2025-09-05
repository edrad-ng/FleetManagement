import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/billing`;

interface BillingRecord {
  id: number;
  tc: string;
  tcNumber: string;
  registrationNumber: string;
  date: string;
  clientId: number;
  provenance: string;
  destination: string;
  unitPrice: number;
  amount: number;
}


const emptyBilling: Omit<BillingRecord, 'id'> = {
  tc: '',
  tcNumber: '',
  registrationNumber: '',
  date: '',
  clientId: 0,
  provenance: '',
  destination: '',
  unitPrice: 0,
  amount: 0,
};

const BillingView = () => {
  const { isAuthenticated } = useAuth();
  const [billingRecords, setBillingRecords] = useState<BillingRecord[]>([]);
  const [clients, setClients] = useState<{ id: number; name: string }[]>([]);
  const [vehicles, setVehicles] = useState<{ id: number; registrationNumber: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  // Removed unused setClientSearch and all vehicleSearch filtering logic

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/clients`).then(res => res.json()),
      fetch(`${API_BASE_URL}/vehicles`).then(res => res.json()),
    ])
      .then(([data, clis, vehs]) => {
        setBillingRecords(data);
        setClients(clis.map((c: any) => ({ id: c.id, name: c.name })));
        setVehicles(vehs.map((v: any) => ({ id: v.id, registrationNumber: v.registrationNumber })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement de la facturation');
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

  const handleSave = async (updatedData: BillingRecord) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tc: updatedData.tc,
          tcNumber: updatedData.tcNumber,
          registrationNumber: updatedData.registrationNumber,
          date: updatedData.date,
          clientId: updatedData.clientId,
          provenance: updatedData.provenance,
          destination: updatedData.destination,
          unitPrice: updatedData.unitPrice,
          amount: updatedData.amount,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      setBillingRecords(billingRecords.map(bill =>
        bill.id === editingId ? updated : bill
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification de la facturation');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<BillingRecord, 'id'>) => {
    try {
      // Only send clientId, not nested client object
      const payload = {
        tc: newData.tc,
        tcNumber: newData.tcNumber,
        registrationNumber: newData.registrationNumber,
        date: newData.date,
        clientId: newData.clientId,
        provenance: newData.provenance,
        destination: newData.destination,
        unitPrice: newData.unitPrice,
        amount: newData.amount,
      };
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setBillingRecords([...billingRecords, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout de la facturation');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setBillingRecords(billingRecords.filter(bill => bill.id !== id));
    } catch {
      setError('Erreur lors de la suppression de la facturation');
    }
  };

  const editingBilling = billingRecords.find(bill => bill.id === editingId);

  // Fix: Use clientId for selection and display
  const getClientName = (id: number) => {
    const client = clients.find(c => c.id === id);
    return client ? client.name : 'Client inconnu';
  };

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Suivi Facturation</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter une facturation
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {billingRecords.map(bill => (
            <EditableCard key={bill.id} onEdit={() => handleEdit(bill.id)}>
              <div className="mb-1"><span className="font-bold">Immatriculation :</span> <span className="font-medium">{bill.registrationNumber}</span></div>
              <div className="mb-1"><span className="font-semibold">T.C :</span> <span className="font-medium">{bill.tc}</span></div>
              <div className="mb-1"><span className="font-semibold">N° T.C :</span> <span className="font-medium">{bill.tcNumber}</span></div>
              <div className="mb-1"><span className="font-semibold">Date :</span> <span className="font-medium">{bill.date}</span></div>
              <div className="mb-1"><span className="font-semibold">Client :</span> <span className="font-medium">{getClientName(bill.clientId)}</span></div>
              <div className="mb-1"><span className="font-semibold">Provenance :</span> <span className="font-medium">{bill.provenance}</span></div>
              <div className="mb-1"><span className="font-semibold">Destination :</span> <span className="font-medium">{bill.destination}</span></div>
              <div className="mb-1"><span className="font-semibold">Prix Unitaire :</span> <span className="font-medium">{bill.unitPrice} €</span></div>
              <div className="mb-1"><span className="font-semibold">Montant :</span> <span className="font-medium">{bill.amount} €</span></div>
              <button onClick={() => handleDelete(bill.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingBilling && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier la Facturation"
          data={editingBilling}
          fields={[
            { name: 'tc', label: 'T.C', type: 'text' },
            { name: 'tcNumber', label: 'N° T.C', type: 'text' },
            {
              name: 'registrationNumber',
              label: 'Immatriculation',
              type: 'select',
              options: vehicles.map(v => ({ value: v.registrationNumber, label: v.registrationNumber })),
            },
            { name: 'date', label: 'Date', type: 'date' },
            {
              name: 'clientId',
              label: 'Client',
              type: 'select',
              options: clients.map(c => ({ value: c.id, label: c.name })),
            },
            { name: 'provenance', label: 'Provenance', type: 'text' },
            { name: 'destination', label: 'Destination', type: 'text' },
            { name: 'unitPrice', label: 'Prix Unitaire', type: 'number' },
            { name: 'amount', label: 'Montant', type: 'number' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter une facturation"
          data={emptyBilling}
          fields={[
            { name: 'tc', label: 'T.C', type: 'text' },
            { name: 'tcNumber', label: 'N° T.C', type: 'text' },
            {
              name: 'registrationNumber',
              label: 'Immatriculation',
              type: 'select',
              options: vehicles.map(v => ({ value: v.registrationNumber, label: v.registrationNumber })),
            },
            { name: 'date', label: 'Date', type: 'date' },
            {
              name: 'clientId',
              label: 'Client',
              type: 'select',
              options: clients.map(c => ({ value: c.id, label: c.name })),
            },
            { name: 'provenance', label: 'Provenance', type: 'text' },
            { name: 'destination', label: 'Destination', type: 'text' },
            { name: 'unitPrice', label: 'Prix Unitaire', type: 'number' },
            { name: 'amount', label: 'Montant', type: 'number' },
          ]}
        />
      )}
    </div>
  );
};

export default BillingView;
