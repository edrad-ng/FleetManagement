import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/expenses`;

interface Expense {
  id: number;
  vehicleId: number;
  date: string;
  type: string;
  amount: number;
}


const emptyExpense: Omit<Expense, 'id'> = {
  vehicleId: 0,
  date: '',
  type: '',
  amount: 0,
};

const ExpensesView = () => {
  const { isAuthenticated } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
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
      .then(([exps, vehs]) => {
        setExpenses(exps.map((exp: any) => ({
          id: exp.id,
          vehicleId: exp.vehicleId,
          date: exp.expenseDate || exp.date,
          type: exp.expenseType || exp.type,
          amount: exp.amount,
        })));
        setVehicles(vehs.map((v: any) => ({ id: v.id, registrationNumber: v.registrationNumber })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des dépenses ou véhicules');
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

  const handleSave = async (updatedData: Expense) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: Number(updatedData.vehicleId),
          expenseDate: updatedData.date,
          expenseType: updatedData.type,
          amount: updatedData.amount,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      setExpenses(expenses.map(exp =>
        exp.id === editingId ? {
          id: updated.id,
          vehicleId: updated.vehicleId,
          date: updated.expenseDate,
          type: updated.expenseType,
          amount: updated.amount,
        } : exp
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification de la dépense');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<Expense, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: Number(newData.vehicleId),
          expenseDate: newData.date,
          expenseType: newData.type,
          amount: newData.amount,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setExpenses([...expenses, {
        id: created.id,
        vehicleId: created.vehicleId,
        date: created.expenseDate,
        type: created.expenseType,
        amount: created.amount,
      }]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout de la dépense');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setExpenses(expenses.filter(exp => exp.id !== id));
    } catch {
      setError('Erreur lors de la suppression de la dépense');
    }
  };

  const editingExpense = expenses.find(exp => exp.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Dépenses Véhicules</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter une dépense
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {expenses.map(exp => (
            <EditableCard key={exp.id} onEdit={() => handleEdit(exp.id)}>
              <div className="text-xl font-semibold mb-2">
                {vehicles.find(v => v.id === exp.vehicleId)?.registrationNumber || 'Véhicule inconnu'}
              </div>
              <div className="mb-1">Date : <span className="font-medium">{exp.date}</span></div>
              <div className="mb-1">Type : <span className="font-medium">{exp.type}</span></div>
              <div className="mb-1">Montant : <span className="font-medium">{exp.amount} €</span></div>
              <button onClick={() => handleDelete(exp.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
            </EditableCard>
          ))}
        </div>
      </div>
      {editingExpense && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier la Dépense"
          data={editingExpense}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'date', label: 'Date', type: 'date' },
            { name: 'type', label: 'Type', type: 'text' },
            { name: 'amount', label: 'Montant', type: 'number' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter une dépense"
          data={emptyExpense}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'date', label: 'Date', type: 'date' },
            { name: 'type', label: 'Type', type: 'text' },
            { name: 'amount', label: 'Montant', type: 'number' },
          ]}
        />
      )}
    </div>
  );
};

export default ExpensesView;
