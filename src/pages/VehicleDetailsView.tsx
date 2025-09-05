

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';

interface FuelRecord {
  id: number;
  liters: number;
  costPerLiter: number;
  totalCost: number;
  fuelDate: string;
  mileage: number;
  fuelType: string;
  station: string;
}

interface MaintenanceRecord {
  id: number;
  maintenanceDate: string;
  description: string;
  cost: number;
  serviceProvider: string;
  mileage: number;
  nextMaintenanceDate: string;
  status: string;
}

interface Document {
  id: number;
  documentType: string;
  documentNumber: string;
  issueDate: string;
  expiryDate: string;
  status: string;
}

interface Expense {
  id: number;
  expenseDate: string;
  expenseType: string;
  amount: number;
  description: string;
}

interface Rental {
  id: number;
  start: string;
  end: string;
  clientId: number;
}

interface Invoice {
  id: number;
  number: string;
  date: string;
  amount: number;
  status: string;
}

interface Vehicle {
  registrationNumber: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  status: string;
  currentMileage: number;
  lastMaintenanceDate?: string;
  isActive?: boolean;
  maintenanceRecords?: MaintenanceRecord[];
  fuelRecords?: FuelRecord[];
  documents?: Document[];
  expenses?: Expense[];
  rentals?: Rental[];
  invoices?: Invoice[];
}

const VehicleDetailsView = () => {
  const { id } = useParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/vehicles/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Erreur lors du chargement des données du véhicule');
        return res.json();
      })
      .then(vehicleData => {
        setVehicle(vehicleData);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des données du véhicule');
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error || !vehicle) return <div className="text-center text-red-600 mt-10">{error || 'Véhicule introuvable'}</div>;

  return (
    <div>
      <div className="max-w-4xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-md">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Retour</button>
        <h2 className="text-2xl font-bold mb-4">Détails du Véhicule</h2>
        <div className="mb-2"><span className="font-semibold">Immatriculation:</span> {vehicle.registrationNumber}</div>
        <div className="mb-2"><span className="font-semibold">Marque:</span> {vehicle.brand}</div>
        <div className="mb-2"><span className="font-semibold">Modèle:</span> {vehicle.model}</div>
        <div className="mb-2"><span className="font-semibold">Année:</span> {vehicle.year}</div>
        <div className="mb-2"><span className="font-semibold">Couleur:</span> {vehicle.color}</div>
        <div className="mb-2"><span className="font-semibold">Statut:</span> {vehicle.status}</div>
        <div className="mb-2"><span className="font-semibold">Kilométrage:</span> {vehicle.currentMileage.toLocaleString()} km</div>
        {vehicle.lastMaintenanceDate && (
          <div className="mb-2"><span className="font-semibold">Dernière maintenance:</span> {vehicle.lastMaintenanceDate}</div>
        )}
        {typeof vehicle.isActive !== 'undefined' && (
          <div className="mb-2"><span className="font-semibold">Actif:</span> {vehicle.isActive ? 'Oui' : 'Non'}</div>
        )}

  {/* Related Data Sections */}
        <div className="mt-8">
          <h3 className="text-xl font-bold mb-2">Carburant</h3>
          {!vehicle.fuelRecords || vehicle.fuelRecords.length === 0 ? (
            <div className="text-gray-500">Aucun enregistrement de carburant.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicle.fuelRecords.map(fuel => (
                <div key={fuel.id} className="border rounded p-3 bg-gray-50">
                  <div>Date: {fuel.fuelDate}</div>
                  <div>Litres: {fuel.liters}</div>
                  <div>Type: {fuel.fuelType}</div>
                  <div>Station: {fuel.station}</div>
                  <div>Coût total: {fuel.totalCost} €</div>
                  <div>Coût/Litre: {fuel.costPerLiter} €</div>
                  <div>Kilométrage: {fuel.mileage}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-bold mb-2">Entretiens</h3>
          {!vehicle.maintenanceRecords || vehicle.maintenanceRecords.length === 0 ? (
            <div className="text-gray-500">Aucun entretien.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicle.maintenanceRecords.map(m => (
                <div key={m.id} className="border rounded p-3 bg-gray-50">
                  <div>Date: {m.maintenanceDate}</div>
                  <div>Description: {m.description}</div>
                  <div>Coût: {m.cost} €</div>
                  <div>Prestataire: {m.serviceProvider}</div>
                  <div>Kilométrage: {m.mileage}</div>
                  <div>Prochain entretien: {m.nextMaintenanceDate}</div>
                  <div>Statut: {m.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-bold mb-2">Documents</h3>
          {!vehicle.documents || vehicle.documents.length === 0 ? (
            <div className="text-gray-500">Aucun document.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicle.documents.map(doc => (
                <div key={doc.id} className="border rounded p-3 bg-gray-50">
                  <div>Type: {doc.documentType}</div>
                  <div>Numéro: {doc.documentNumber}</div>
                  <div>Date émission: {doc.issueDate}</div>
                  <div>Date expiration: {doc.expiryDate}</div>
                  <div>Statut: {doc.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-bold mb-2">Dépenses</h3>
          {!vehicle.expenses || vehicle.expenses.length === 0 ? (
            <div className="text-gray-500">Aucune dépense.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicle.expenses.map(exp => (
                <div key={exp.id} className="border rounded p-3 bg-gray-50">
                  <div>Date: {exp.expenseDate}</div>
                  <div>Type: {exp.expenseType}</div>
                  <div>Montant: {exp.amount} €</div>
                  <div>Description: {exp.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-8">
          <h3 className="text-xl font-bold mb-2">Locations</h3>
          {!vehicle.rentals || vehicle.rentals.length === 0 ? (
            <div className="text-gray-500">Aucune location.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicle.rentals.map(rental => (
                <div key={rental.id} className="border rounded p-3 bg-gray-50">
                  <div>Début: {rental.start}</div>
                  <div>Fin: {rental.end}</div>
                  <div>Client ID: {rental.clientId}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-8">
          <h3 className="text-xl font-bold mb-2">Factures</h3>
          {!vehicle.invoices || vehicle.invoices.length === 0 ? (
            <div className="text-gray-500">Aucune facture.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicle.invoices.map(inv => (
                <div key={inv.id} className="border rounded p-3 bg-gray-50">
                  <div>Numéro: {inv.number}</div>
                  <div>Date: {inv.date}</div>
                  <div>Montant: {inv.amount} €</div>
                  <div>Statut: {inv.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleDetailsView;
