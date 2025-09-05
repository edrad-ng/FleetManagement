import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditableCard from '../components/EditableCard';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/documents`;

interface Document {
  id: number;
  vehicleId: number;
  type: string;
  issueDate: string;
  expiry: string;
}


const emptyDocument: Omit<Document, 'id'> = {
  vehicleId: 0,
  type: '',
  issueDate: '',
  expiry: '',
};

const DocumentsView = () => {
  const { isAuthenticated } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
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
      .then(([docs, vehs]) => {
        // Map backend docs to frontend format
        setDocuments(docs.map((doc: any) => ({
          id: doc.id,
          vehicleId: doc.vehicleId,
          type: doc.documentType || doc.type,
          issueDate: doc.issueDate || doc.issueDate || '',
          expiry: doc.expiryDate || doc.expiry,
        })));
        setVehicles(vehs.map((v: any) => ({ id: v.id, registrationNumber: v.registrationNumber })));
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des documents ou véhicules');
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

  const handleSave = async (updatedData: Document) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: Number(updatedData.vehicleId),
          documentType: updatedData.type,
          issueDate: updatedData.issueDate,
          expiryDate: updatedData.expiry,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      setDocuments(documents.map(doc =>
        doc.id === editingId ? {
          id: updated.id,
          vehicleId: updated.vehicleId,
          type: updated.documentType,
          issueDate: updated.issueDate,
          expiry: updated.expiryDate,
        } : doc
      ));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification du document');
    }
  };

  const handleAdd = () => {
    setAdding(true);
  };

  const handleAddSave = async (newData: Omit<Document, 'id'>) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: Number(newData.vehicleId),
          documentType: newData.type,
          issueDate: newData.issueDate,
          expiryDate: newData.expiry,
        }),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout');
      const created = await res.json();
      setDocuments([...documents, {
        id: created.id,
        vehicleId: created.vehicleId,
        type: created.documentType,
        issueDate: created.issueDate,
        expiry: created.expiryDate,
      }]);
      setAdding(false);
    } catch {
      setError('Erreur lors de l\'ajout du document');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setDocuments(documents.filter(doc => doc.id !== id));
    } catch {
      setError('Erreur lors de la suppression du document');
    }
  };

  const editingDocument = documents.find(doc => doc.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Documents Administratifs</h2>
        {isAuthenticated && (
          <button
            onClick={handleAdd}
            className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Ajouter un document
          </button>
        )}
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {documents.map(doc => {
            const daysRemaining = doc.expiry ? Math.max(0, Math.ceil((new Date(doc.expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : '';
            return (
              <EditableCard key={doc.id} onEdit={() => handleEdit(doc.id)}>
                <div className="text-xl font-semibold mb-2">
                  {vehicles.find(v => v.id === doc.vehicleId)?.registrationNumber || 'Véhicule inconnu'}
                </div>
                <div className="mb-1">Type : <span className="font-medium">{doc.type}</span></div>
                <div className="mb-1">Date d'émission : <span className="font-medium">{doc.issueDate}</span></div>
                <div className="mb-1">Expiration : <span className="font-medium">{doc.expiry}</span></div>
                <div className="mb-1">Jours restants : <span className="font-medium">{daysRemaining}</span></div>
                <button onClick={() => handleDelete(doc.id)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
              </EditableCard>
            );
          })}
        </div>
      </div>
      {editingDocument && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier le Document"
          data={editingDocument}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'type', label: 'Type', type: 'text' },
            { name: 'issueDate', label: "Date d'émission", type: 'date' },
            { name: 'expiry', label: 'Expiration', type: 'date' },
          ]}
        />
      )}
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleAddSave}
          title="Ajouter un document"
          data={emptyDocument}
          fields={[
            {
              name: 'vehicleId',
              label: 'Véhicule',
              type: 'select',
              options: vehicles.map(v => ({ value: v.id, label: v.registrationNumber })),
            },
            { name: 'type', label: 'Type', type: 'text' },
            { name: 'issueDate', label: "Date d'émission", type: 'date' },
            { name: 'expiry', label: 'Expiration', type: 'date' },
          ]}
        />
      )}
    </div>
  );
};

export default DocumentsView;
