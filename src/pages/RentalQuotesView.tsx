import { useState, useEffect } from 'react';
import RentalQuoteVehicleTypeForm from '../components/RentalQuoteVehicleTypeForm';
import type { RentalQuoteVehicleType as BaseRentalQuoteVehicleType } from '../components/RentalQuoteVehicleTypeForm';
import EditModal from '../components/EditModal';
import EditableCard from '../components/EditableCard';
import EditableLine from '../components/EditableLine';
import { useAuth } from '../contexts/AuthContext';
import ClientSelect from '../components/ClientSelect';

interface RentalQuote {
  id: number;
  quoteNumber: string;
  date: string;
  amount: number;
  status: string;
  notes?: string;
  lines?: { vehicleTypeName: string; quantity: number }[];
  designation?: string;
  clientId?: number;
  clientName?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/rentalquotes`;


const RentalQuotesView = () => {
  const { isAuthenticated } = useAuth();
  const [vehicleTypes, setVehicleTypes] = useState<{ id: number; name: string }[]>([]);
  const [quoteVehicleTypes, setQuoteVehicleTypes] = useState<(BaseRentalQuoteVehicleType & { clientId: number })[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [showVehicleTypeForm, setShowVehicleTypeForm] = useState(false);
  const [quotes, setQuotes] = useState<RentalQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addClientId, setAddClientId] = useState<number>(0);
  const [addClientName, setAddClientName] = useState<string>('');
  const [addClients, setAddClients] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    Promise.all([
      fetch(API_URL).then(res => res.json()),
      fetch(`${API_BASE_URL}/vehicletypes`).then(res => res.json()),
      fetch(`${API_BASE_URL}/rentalquotevehicletypes`).then(res => res.json())
    ])
      .then(([quotesData, vehicleTypesData, quoteVehicleTypesData]) => {
        setQuotes(quotesData);
        setVehicleTypes(vehicleTypesData);
        setQuoteVehicleTypes(quoteVehicleTypesData);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des devis, types de véhicule ou détails de devis');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/clients`)
      .then(res => res.json())
      .then(data => setAddClients(data.map((c: any) => ({ id: c.id, name: c.name })) ))
      .catch(() => setAddClients([]));
  }, []);

  const handleEdit = (id: number) => setEditingId(id);
  const handleClose = () => {
    setEditingId(null);
    setAdding(false);
  };

  const handleSave = async (updatedData: RentalQuote) => {
    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      setQuotes(quotes.map(q => q.id === editingId ? updated : q));
      setEditingId(null);
    } catch {
      setError('Erreur lors de la modification du devis');
    }
  };

  const handleAdd = () => {
    setAdding(true);
    setAddClientId(0);
    setAddClientName('');
    setQuoteVehicleTypes([]);
  };
  // Removed unused handleAddSave

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur lors de la suppression');
      setQuotes(quotes.filter(q => q.id !== id));
    } catch {
      setError('Erreur lors de la suppression du devis');
    }
  };

  const handleDownloadPDF = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}/pdf`);
      if (!res.ok) throw new Error('Erreur lors de la génération du PDF');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RentalQuote_${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Erreur lors de la génération du PDF');
    }
  };

  const handleAddQuote = async () => {
    if (quoteVehicleTypes.length === 0) return;
    // Prepare quote data (DTO format)
    const quotePayload = {
      quoteNumber: `Q${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      amount: quoteVehicleTypes.reduce((sum, l) => sum + l.totalTTC, 0),
      status: 'Draft',
      notes: '',
      clientId: addClientId,
      clientName: addClientName,
      lines: quoteVehicleTypes.map(l => ({
        vehicleTypeId: l.vehicleTypeId,
        vehicleTypeName: l.vehicleTypeName,
        quantity: l.quantity,
        designation: l.designation,
        tva: l.tva,
        unitPrice: l.unitPrice,
        totalHT: l.totalHT,
        totalTTC: l.totalTTC
      }))
    };
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quotePayload),
      });
      if (!res.ok) throw new Error('Erreur lors de l\'ajout du devis');
      const created = await res.json();
      setQuotes([...quotes, created]);
      setAdding(false);
      setIsValidating(false);
      setAddClientId(0);
      setAddClientName('');
      setQuoteVehicleTypes([]);
    } catch {
      setError('Erreur lors de l\'ajout du devis');
    }
  };

  const editingQuote = quotes.find(q => q.id === editingId);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Devis de Location</h2>
        <button
          onClick={handleAdd}
          className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Ajouter un devis
        </button>
      </div>
      <div className="flex-1 w-full max-w-6xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-20">
          {quotes.map(quote => (
            <EditableCard key={quote.id} onEdit={() => handleEdit(quote.id)}>
              <div className="text-xl font-semibold mb-2">{quote.quoteNumber}</div>
              <div className="mb-1">Date : <span className="font-medium">{quote.date}</span></div>
              <div className="mb-1">Montant : <span className="font-medium">{quote.amount} €</span></div>
              <div className="mb-1">Statut : <span className="font-medium">{quote.status}</span></div>
              <div className="mb-1">Client : <span className="font-medium">{quote.clientName ?? ''}</span></div>
              <div className="mb-1">Notes : <span className="font-medium">{quote.notes}</span></div>
              <div className="mb-1">Désignation : <span className="font-medium">{
                quote.designation
                  ? quote.designation
                  : Array.isArray(quote.lines)
                    ? quote.lines.map((l: { vehicleTypeName: string; quantity: number }) => `${l.vehicleTypeName} (${l.quantity})`).join(', ')
                    : ''
              }</span></div>
              <button onClick={() => handleDownloadPDF(quote.id)} className="mt-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-700">Télécharger PDF</button>
              <button onClick={() => handleDelete(quote.id)} className="mt-2 ml-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Supprimer</button>
              {/* <button onClick={() => setSelectedQuoteId(quote.id)} className="mt-2 ml-2 px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-700">Gérer les types de véhicule</button> */}
            </EditableCard>
          ))}
        </div>
        {/* Rental Quote Vehicle Types Section */}
        {isAuthenticated && (
          <div className="mt-8">
            <h3 className="text-lg font-bold mb-2">Type de véhicule</h3>
            <button
              className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={() => setShowVehicleTypeForm(true)}
            >
              Type de véhicule
            </button>
            {showVehicleTypeForm && (
                <RentalQuoteVehicleTypeForm
                  vehicleTypes={vehicleTypes}
                  onAdd={item => {
                    setQuoteVehicleTypes(prev => [...prev, { ...item, clientId: 0 }]);
                    setShowVehicleTypeForm(false);
                  }}
                />
            )}
            {quoteVehicleTypes.length > 0 && (
              <div className="space-y-2">
                {quoteVehicleTypes.map((item, idx) => (
                  <EditableLine
                    key={idx}
                    vehicleTypeName={item.vehicleType?.name ?? item.vehicleTypeName ?? ''}
                    quantity={item.quantity}
                    price={item.unitPrice}
                    clientId={item.clientId}
                    editable={!isValidating}
                    onChange={(field, value) => {
                      const updated = [...quoteVehicleTypes];
                      updated[idx] = { ...updated[idx], [field]: value };
                      setQuoteVehicleTypes(updated);
                    }}
                    onDelete={() => {
                      setQuoteVehicleTypes(quoteVehicleTypes.filter((_, i) => i !== idx));
                    }}
                  />
                ))}
                {!isValidating && (
                  <button
                    className="mt-4 px-4 py-2 bg-green-700 text-white rounded shadow hover:bg-green-800"
                    onClick={() => setIsValidating(true)}
                  >
                    Valider le devis
                  </button>
                )}
                {isValidating && (
                  <div className="mt-4 text-green-700 font-bold">Devis validé et enregistré !</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {editingQuote && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          title="Modifier le Devis"
          data={editingQuote}
          fields={[
            { name: 'quoteNumber', label: 'Numéro de devis', type: 'text' },
            { name: 'date', label: 'Date', type: 'date' },
            { name: 'amount', label: 'Montant', type: 'number' },
            { name: 'status', label: 'Statut', type: 'text' },
            { name: 'notes', label: 'Notes', type: 'text' },
          ]}
        />
      )}
      {/* Add Quote Modal */}
      {adding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Ajouter un devis</h3>
            {!addClientId ? (
              <div>
                <label className="block text-sm font-medium mb-2">Client</label>
                <ClientSelect value={addClientId} clients={addClients} onChange={id => {
                  setAddClientId(id);
                  const client = addClients.find(c => c.id === id);
                  setAddClientName(client ? client.name : '');
                }} />
                <button className="mt-4 px-4 py-2 bg-gray-300 rounded" onClick={handleClose}>Annuler</button>
              </div>
            ) : (
              <div>
                <div className="mb-4 text-base font-semibold text-blue-700">Client : {addClientName}</div>
                <RentalQuoteVehicleTypeForm
                  vehicleTypes={vehicleTypes}
                  onAdd={item => {
                    setQuoteVehicleTypes(prev => [...prev, { ...item, clientId: addClientId }]);
                  }}
                />
                {quoteVehicleTypes.length > 0 && (
                  <div className="space-y-2 mt-4">
                    <div className="font-bold text-blue-700 mb-2">Lignes pour {addClientName}</div>
                    {quoteVehicleTypes.map((item, idx) => (
                      <EditableLine
                        key={idx}
                        vehicleTypeName={item.vehicleType?.name ?? item.vehicleTypeName ?? ''}
                        quantity={item.quantity}
                        price={item.unitPrice}
                        clientId={item.clientId}
                        editable={!isValidating}
                        onChange={(field, value) => {
                          const updated = [...quoteVehicleTypes];
                          updated[idx] = { ...updated[idx], [field]: value };
                          setQuoteVehicleTypes(updated);
                        }}
                        onDelete={() => {
                          setQuoteVehicleTypes(quoteVehicleTypes.filter((_, i) => i !== idx));
                        }}
                      />
                    ))}
                    {!isValidating && (
                      <button
                        className="mt-4 px-4 py-2 bg-green-700 text-white rounded shadow hover:bg-green-800"
                        onClick={handleAddQuote}
                      >
                        Valider le devis
                      </button>
                    )}
                    {isValidating && (
                      <div className="mt-4 text-green-700 font-bold">Devis validé et enregistré !</div>
                    )}
                  </div>
                )}
                <button className="mt-4 px-4 py-2 bg-gray-300 rounded" onClick={handleClose}>Annuler</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalQuotesView;
