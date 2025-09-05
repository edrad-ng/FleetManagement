import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/invoices`;

interface Invoice {
  id: number;
  number: string;
  client: string;
  date: string;
  amount: number;
  status: string;
}


const emptyInvoice: Omit<Invoice, 'id'> = {
  number: '',
  client: '',
  date: '',
  amount: 0,
  status: '',
};

const InvoicesView = () => {
  const { isAuthenticated } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  // Removed unused setClientSearch

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/clients`).then(res => res.json()),
    ])
      .then(([data, clis]) => {
        setInvoices(data);
        setClients(clis.map((c: any) => ({ id: c.id, name: c.name })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des factures');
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

  const handleSave = async (updatedData: Invoice) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      setInvoices(invoices.map(inv =>
        inv.id === editingId ? updated : inv
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification de la facture');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<Invoice, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setInvoices([...invoices, created]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout de la facture');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setInvoices(invoices.filter(inv => inv.id !== id));
    } catch {
      setError('Erreur lors de la suppression de la facture');
    }
  };

  const editingInvoice = invoices.find(inv => inv.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Recap Factures</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter une facture
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {invoices.map(inv => (
            <EditableCard key={inv.id} onEdit={() => handleEdit(inv.id)}>
              <div className="text-xl font-semibold mb-2">{inv.number}</div>
              <div className="mb-1">Client : <span className="font-medium">{inv.client}</span></div>
              <div className="mb-1">Date : <span className="font-medium">{inv.date}</span></div>
              <div className="mb-1">Montant : <span className="font-medium">{inv.amount} €</span></div>
              <div className="mb-1">Statut : <span className="font-medium">{inv.status}</span></div>
              <button onClick={() => handleDelete(inv.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingInvoice && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier la Facture"
          data={editingInvoice}
          fields={[
            { name: 'number', label: 'Numéro', type: 'text' },
            {
              name: 'client',
              label: 'Client',
              type: 'select',
              options: clients.map(c => ({ value: c.name, label: c.name })),
            },
            { name: 'date', label: 'Date', type: 'date' },
            { name: 'amount', label: 'Montant', type: 'number' },
            { name: 'status', label: 'Statut', type: 'text' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter une facture"
          data={emptyInvoice}
          fields={[
            { name: 'number', label: 'Numéro', type: 'text' },
            {
              name: 'client',
              label: 'Client',
              type: 'select',
              options: clients.map(c => ({ value: c.name, label: c.name })),
            },
            { name: 'date', label: 'Date', type: 'date' },
            { name: 'amount', label: 'Montant', type: 'number' },
            { name: 'status', label: 'Statut', type: 'text' },
          ]}
        />
      )}
    </div>
  );
};

export default InvoicesView;
