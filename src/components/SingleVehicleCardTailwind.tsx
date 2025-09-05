import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router';

type TruckCardProps = {
  id: string;
  type: string;
  driverIdentity: string;
  driverLicense: string;
  assignedTo?: string;
  fuelLevel: number;
  lastMaintenance: string;
  nextService: string;
  status: string;
  onDelete: (id: number) => Promise<void>;
  onEdit: () => void;
  detailsLink?: string;
};

const TruckCard: React.FC<TruckCardProps> = ({
  id,
  type,
  driverIdentity,
  driverLicense,
  assignedTo,
  fuelLevel,
  lastMaintenance,
  nextService,
  status,
  onDelete,
  onEdit,
  detailsLink
}) => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="w-90 bg-white border border-gray-200 rounded-lg p-4 shadow-sm font-sans">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-lg text-blue-400">{id}</h2>
          <p className="text-sm text-gray-500">{type}</p>
        </div>
        <div className={`text-xs font-semibold px-3 py-1 rounded-full 
          ${status.toLowerCase() === 'disponible' 
            ? 'bg-green-100 text-green-600' 
            : 'bg-red-100 text-red-600'}`}>
          {status}
        </div>
      </div>

      {/* Driver info */}
      <div className="mb-4">
        <p className="text-sm">
          <span className="font-medium">Chauffeur : </span>{' '}
          <span className="text-blue-600">{driverIdentity}</span>
        </p>
        <p className="text-sm">
          <span className="font-medium">Permis : </span>{' '}
          <span className="text-blue-600">{driverLicense}</span>
        </p>
        {assignedTo && (
          <p className="text-sm">
            <span className="font-medium">Client actuel : </span>{' '}
            <span className="text-blue-600">{assignedTo}</span>
          </p>
        )}
      </div>

      {/* Fuel level */}
      <div className="mb-4">
        <p className="text-sm font-medium mb-1">⛽ Niveau de carburant</p>
        <div className="w-full h-2 bg-gray-200 rounded-full">
          <div
            className="h-2 bg-green-500 rounded-full"
            style={{ width: `${fuelLevel}%` }}
          />
        </div>
        <p className="text-xs text-green-600 font-semibold mt-1 text-right">{fuelLevel}%</p>
      </div>

      {/* Maintenance */}
      <div className="mb-4 text-sm space-y-1">
        <p>🛠️ <span className="font-medium">Dernier entretien:</span> {lastMaintenance}</p>
        <p>⚙️ <span className="font-medium">Prochain entretien:</span> {nextService}</p>
      </div>

      {/* Buttons */}
      <div className="flex space-x-2">
        {isAuthenticated && 
        <button className="flex-1 border border-gray-300 rounded-md py-2 text-sm bg-gray-50 hover:bg-gray-100"
            onClick={onEdit}>
            Modifier
        </button>}
        {isAuthenticated && (
        <button className="flex-1 border border-gray-300 rounded-md py-2 text-sm bg-gray-50 hover:bg-gray-100"
          onClick={() => onDelete}>
          Supprimer
        </button>)}
        {detailsLink && <button className="flex-1 border border-gray-300 rounded-md py-2 text-sm bg-gray-50 hover:bg-gray-100">
          <Link to={detailsLink}>Détails</Link>
        </button>}
      </div>
    </div>
  );
};

export default TruckCard;
