import type { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface EditableCardProps {
  children: ReactNode;
  onEdit?: () => void;
}

export default function EditableCard({ children, onEdit }: EditableCardProps) {
  const { isAuthenticated } = useAuth();

  // Separate children: first line, rest, and button
  const childrenArray = Array.isArray(children) ? children : [children];
  const firstLine = childrenArray[0];
  const restLines = childrenArray.slice(1);

  return (
    <div className="bg-white rounded-xl shadow-md flex flex-col items-center justify-center p-6 transition-transform hover:scale-105 w-100 h-96 overflow-auto">
      {firstLine}
      {restLines.length > 0 && (
        <div className="w-full flex flex-col items-start">
          {restLines.map((line, idx) => (
            typeof line === 'string' || typeof line === 'number'
              ? <span key={idx} className="font-semibold">{line}</span>
              : line
          ))}
        </div>
      )}
      {isAuthenticated && onEdit && (
        <div className="w-full flex justify-center">
          <button
            onClick={onEdit}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
