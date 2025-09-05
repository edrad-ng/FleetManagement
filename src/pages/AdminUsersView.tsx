import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface User {
  id: number;
  username: string;
  role: string;
}

const API_URL = `${API_BASE_URL}/users`;


const AdminUsersView = () => {
  const { isAuthenticated, user } = useAuth();
  const userRole = typeof user === 'object' && user ? (user as any).role : '';
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch(API_URL, {
      headers: { 'X-User-Role': userRole }
    })
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur lors du chargement des utilisateurs');
        setLoading(false);
      });
  }, [userRole]);

  const handleAdd = () => setAdding(true);
  const handleClose = () => {
    setAdding(false);
  };


  if (!isAuthenticated || userRole !== 'administrator') {
    return <div className="text-center mt-10 text-red-600">Accès réservé aux administrateurs.</div>;
  }

  if (loading) return <div className="text-center mt-10">Chargement...</div>;
  if (error) return <div className="text-center text-red-600 mt-10">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="sticky top-16 z-30 w-full bg-gray-50 pt-2 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-center flex-1">Gestion des utilisateurs</h2>
        <button
          onClick={handleAdd}
          className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Ajouter un utilisateur
        </button>
      </div>
      <div className="flex-1 w-full max-w-4xl px-2 mt-2 overflow-y-auto">
        <div className="flex flex-wrap justify-center gap-10">
          {users.map(u => (
            <div key={u.id} className="bg-white shadow rounded p-4 w-64 mb-4">
              <div className="text-lg font-semibold mb-2">{u.username}</div>
              <div className="mb-1">Rôle : <span className="font-medium">{u.role}</span></div>
            </div>
          ))}
        </div>
      </div>
      {adding && (
        <EditModal
          isOpen={true}
          onClose={handleClose}
          onSave={async (newData: any) => {
            try {
              // Send password as PasswordHash to backend
              const payload = {
                username: newData.username,
                PasswordHash: newData.password,
                role: newData.role
              };
              const res = await fetch(API_URL, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-User-Role': userRole
                },
                body: JSON.stringify(payload),
              });
              if (!res.ok) throw new Error('Erreur lors de l\'ajout');
              const created = await res.json();
              setUsers([...users, created]);
              setAdding(false);
            } catch {
              setError('Erreur lors de l\'ajout de l\'utilisateur');
            }
          }}
          title="Ajouter un utilisateur"
          data={{ username: '', password: '', role: 'regular' }}
          fields={[
            { name: 'username', label: 'Nom d\'utilisateur', type: 'text' },
            { name: 'password', label: 'Mot de passe', type: 'password' },
            { name: 'role', label: 'Rôle', type: 'select', options: [
              { value: 'administrator', label: 'Administrateur' },
              { value: 'regular', label: 'Utilisateur' }
            ] },
          ]}
        />
      )}
    </div>
    );
};

export default AdminUsersView;
