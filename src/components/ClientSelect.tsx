import React from 'react';

interface ClientSelectProps {
  value: number;
  clients: { id: number; name: string }[];
  onChange: (value: number) => void;
  disabled?: boolean;
}

const ClientSelect: React.FC<ClientSelectProps> = ({ value, clients, onChange, disabled }) => (
  <select
    value={value}
    onChange={e => onChange(Number(e.target.value))}
    disabled={disabled}
    className="w-40 border rounded px-2"
  >
    <option value="">Sélectionner client</option>
    {clients.map(c => (
      <option key={c.id} value={c.id}>{c.name}</option>
    ))}
  </select>
);

export default ClientSelect;
