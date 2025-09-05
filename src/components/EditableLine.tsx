import React from 'react';

interface EditableLineProps {
  vehicleTypeName: string;
  quantity: number;
  price: number;
  clientId: number;
  onChange: (field: string, value: any) => void;
  onDelete: () => void;
  editable: boolean;
}

const EditableLine: React.FC<EditableLineProps> = ({
  vehicleTypeName,
  quantity,
  price,
  onChange,
  onDelete,
  editable,
}) => {
  return (
    <div className="flex items-center gap-2 p-2 bg-white bg-opacity-60 rounded shadow">
      <span className="font-semibold w-32">{vehicleTypeName}</span>
      {editable ? (
        <input
          type="number"
          value={quantity}
          min={1}
          className="w-16 border rounded px-2"
          onChange={e => onChange('quantity', Number(e.target.value))}
        />
      ) : (
        <span className="w-16">{quantity}</span>
      )}
      {editable ? (
        <input
          type="number"
          value={price}
          min={0}
          className="w-20 border rounded px-2"
          onChange={e => onChange('price', Number(e.target.value))}
        />
      ) : (
        <span className="w-20">{price} €</span>
      )}
      {editable && (
        <button
          className="ml-2 px-2 py-1 bg-red-500 text-white rounded"
          onClick={onDelete}
        >
          Supprimer
        </button>
      )}
    </div>
  );
};

export default EditableLine;
