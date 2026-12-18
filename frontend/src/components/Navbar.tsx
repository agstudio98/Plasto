import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Languages, LogOut, Plus, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'es' : 'en');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const genericAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
  const getAvatarUrl = (path?: string) => {
    if (!path) return genericAvatar;
    if (path.startsWith('http')) return path;
    return `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'}${path}`;
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <Link to="/" className="text-3xl font-bold text-primary tracking-tighter font-fascinate">
              Plasto
            </Link>
            <div className="hidden md:flex ml-10 space-x-8">
              <Link to={user ? '/catalog' : '/login'} state={!user ? { from: '/catalog' } : undefined} className="text-gray-600 hover:text-primary font-medium transition-colors">{t('NAV.CATALOG')}</Link>
              <Link to={user ? '/forum' : '/login'} state={!user ? { from: '/forum' } : undefined} className="text-gray-600 hover:text-primary font-medium transition-colors">{t('NAV.FORUM')}</Link>
              <Link to="/support" className="text-gray-600 hover:text-primary font-medium transition-colors">{t('NAV.SUPPORT')}</Link>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <button onClick={toggleLanguage} className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors" title="Change Language">
              <Languages size={20} />
            </button>

            {user ? (
              <>
                <Link to="/creator" className="flex items-center bg-primary/10 text-primary px-4 py-2 rounded-full hover:bg-primary hover:text-white transition-all font-bold text-sm">
                  <Plus size={18} className="mr-1" />
                  {t('CREATOR.TITLE')}
                </Link>
                <Link to="/profile" className="group flex items-center gap-2 p-1 pr-3 hover:bg-gray-50 rounded-full transition-all border border-transparent hover:border-gray-100">
                  <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20 group-hover:border-primary transition-all">
                    <img 
                      src={getAvatarUrl(user.avatar)} 
                      alt="avatar" 
                      className="w-full h-full object-cover" 
                      onError={(e) => { (e.target as HTMLImageElement).src = genericAvatar; }}
                    />
                  </div>
                  <span className="text-sm font-bold text-gray-700">{user.name.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="p-2 rounded-full hover:bg-red-50 transition-colors text-red-500" title={t('NAV.LOGOUT')}>
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <Link to="/login" className="flex items-center px-6 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-orange-600 shadow-lg shadow-primary/20 transition-all active:scale-95">
                {t('NAV.LOGIN')}
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-4 space-y-2">
          <Link to={user ? '/catalog' : '/login'} state={!user ? { from: '/catalog' } : undefined} className="block px-3 py-2 rounded-md text-gray-600 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>{t('NAV.CATALOG')}{!user && <span className="ml-2 text-xs text-primary">Inicia sesión para ver</span>}</Link>
          <Link to={user ? '/forum' : '/login'} state={!user ? { from: '/forum' } : undefined} className="block px-3 py-2 rounded-md text-gray-600 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>{t('NAV.FORUM')}{!user && <span className="ml-2 text-xs text-primary">Inicia sesión para ver</span>}</Link>
          <Link to="/support" className="block px-3 py-2 rounded-md text-gray-600 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>{t('NAV.SUPPORT')}</Link>
          <div className="flex items-center space-x-4 px-3 py-2">
            <button onClick={toggleLanguage} className="p-2 rounded-full text-gray-600 hover:bg-gray-100"><Languages size={20} /></button>
          </div>
          {user ? (
            <div className="pt-2 border-t border-gray-200">
              <Link to="/creator" className="block px-3 py-2 rounded-md text-primary font-bold" onClick={() => setMobileMenuOpen(false)}>{t('CREATOR.TITLE')}</Link>
              <Link to="/profile" className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-600" onClick={() => setMobileMenuOpen(false)}>
                <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200">
                   <img src={getAvatarUrl(user.avatar)} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <span className="font-bold">{t('NAV.PROFILE')}</span>
              </Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-md text-red-500 font-medium">{t('NAV.LOGOUT')}</button>
            </div>
          ) : (
            <Link to="/login" className="block px-3 py-2 bg-primary text-white rounded-md text-center font-bold" onClick={() => setMobileMenuOpen(false)}>{t('NAV.LOGIN')}</Link>
          )}
        </div>
      )}
    </nav>
  );
};
