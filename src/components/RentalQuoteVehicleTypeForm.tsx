import { useState } from 'react';

export interface RentalQuoteVehicleType {
  id?: number;
  rentalQuoteId?: number;
  vehicleTypeId: number;
  vehicleType?: { id: number; name: string };
  vehicleTypeName?: string;
  quantity: number;
  designation: string;
  tva: number;
  unitPrice: number;
  totalHT: number;
  totalTTC: number;
}

interface Props {
  vehicleTypes: { id: number; name: string }[];
  onAdd: (item: RentalQuoteVehicleType) => void;
}

const RentalQuoteVehicleTypeForm = ({ vehicleTypes, onAdd}: Props) => {
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [designation, setDesignation] = useState('');
  const [tva, setTva] = useState(20);
  const [unitPrice, setUnitPrice] = useState(0);

  const today = new Date().toISOString().slice(0, 10);

  const handleAdd = () => {
    if (!selectedTypeId) return;
    const type = vehicleTypes.find(t => t.id === selectedTypeId);
    if (!type) return;
    const totalHT = quantity * unitPrice;
    const totalTTC = totalHT * (1 + tva / 100);
    onAdd({
      vehicleTypeId: selectedTypeId,
      vehicleTypeName: type.name,
      quantity,
      designation,
      tva,
      unitPrice,
      totalHT,
      totalTTC,
    });
    setSelectedTypeId(null);
    setQuantity(1);
    setDesignation('');
    setTva(20);
    setUnitPrice(0);
  };

  return (
    <div className="p-4 bg-gray-50 rounded shadow mb-4">
      <div className="flex flex-row flex-wrap gap-4 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input type="date" className="border rounded px-2 py-1 w-32 bg-gray-100" value={today} readOnly />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Type de véhicule</label>
          <select
            className="border rounded px-2 py-1"
            value={selectedTypeId ?? ''}
            onChange={e => setSelectedTypeId(Number(e.target.value))}
          >
            <option value="">Choisir...</option>
            {vehicleTypes.map(type => (
              <option key={type.id} value={type.id}>{type.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Quantité</label>
          <input type="number" min={1} className="border rounded px-2 py-1 w-20" value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Désignation</label>
          <input type="text" className="border rounded px-2 py-1" value={designation} onChange={e => setDesignation(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">TVA (%)</label>
          <input type="number" min={0} className="border rounded px-2 py-1 w-20" value={tva} onChange={e => setTva(Number(e.target.value))} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Prix Unitaire (€)</label>
          <input type="number" min={0} className="border rounded px-2 py-1 w-20" value={unitPrice} onChange={e => setUnitPrice(Number(e.target.value))} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total HT (€)</label>
          <input type="number" className="border rounded px-2 py-1 w-24 bg-gray-100" value={quantity * unitPrice} readOnly />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total TTC (€)</label>
          <input type="number" className="border rounded px-2 py-1 w-24 bg-gray-100" value={quantity * unitPrice * (1 + tva / 100)} readOnly />
        </div>
        <button type="button" className="ml-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={handleAdd}>
          Ajouter
        </button>
      </div>
    </div>
  );
};

export default RentalQuoteVehicleTypeForm;
