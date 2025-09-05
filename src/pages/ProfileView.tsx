import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EditModal from '../components/EditModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ProfileView = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isAuthenticated || !user) {
    return <div className="text-center mt-10 text-red-600">Vous devez être connecté.</div>;
  }

  const handleChangePassword = async (data: any) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          oldPassword: data.oldPassword,
          newPassword: data.newPassword
        })
      });
      if (!res.ok) throw new Error('Erreur lors du changement de mot de passe');
      setSuccess('Mot de passe changé avec succès');
      setChanging(false);
    } catch {
      setError('Erreur lors du changement de mot de passe');
    }
  };

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0 flex-1">
      <div className="max-w-md w-full bg-white shadow rounded p-6 mt-10">
        <h2 className="text-xl font-bold mb-4">Profil utilisateur</h2>
        <div className="mb-2">Nom d'utilisateur : <span className="font-medium">{user.username}</span></div>
        <div className="mb-2">Rôle : <span className="font-medium">{user.role}</span></div>
        <button
          onClick={() => setChanging(true)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Changer le mot de passe
        </button>
        <button
          onClick={logout}
          className="mt-4 ml-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Déconnexion
        </button>
        {error && <div className="text-red-600 mt-4">{error}</div>}
        {success && <div className="text-green-600 mt-4">{success}</div>}
      </div>
      {changing && (
        <EditModal
          isOpen={true}
          onClose={() => setChanging(false)}
          onSave={handleChangePassword}
          title="Changer le mot de passe"
          data={{ oldPassword: '', newPassword: '' }}
          fields={[
            { name: 'oldPassword', label: 'Ancien mot de passe', type: 'password' },
            { name: 'newPassword', label: 'Nouveau mot de passe', type: 'password' }
          ]}
        />
      )}
    </div>
  );
};

export default ProfileView;
