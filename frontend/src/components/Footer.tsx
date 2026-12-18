import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Globe, Share2, MessageCircle, Mail, MapPin, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <footer className="bg-gray-50 border-t border-gray-200 pt-16 pb-8 transition-colors duration-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand and About */}
          <div className="space-y-6">
            <Link to="/" className="text-base sm:text-lg font-bold text-gray-400 tracking-tighter font-fascinate">
              Plasto
            </Link>
            <p className="text-gray-500 leading-relaxed max-w-xs">
              {t('FOOTER.ABOUT_DESC')}
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-white rounded-full text-gray-400 hover:text-primary hover:shadow-md transition-all shadow-sm">
                <Share2 size={20} />
              </a>
              <a href="#" className="p-2 bg-white rounded-full text-gray-400 hover:text-primary hover:shadow-md transition-all shadow-sm">
                <Globe size={20} />
              </a>
              <a href="#" className="p-2 bg-white rounded-full text-gray-400 hover:text-primary hover:shadow-md transition-all shadow-sm">
                <MessageCircle size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="text-lg font-bold text-gray-900">{t('FOOTER.LINKS')}</h4>
            <ul className="space-y-4">
              <li>
                <Link to="/catalog" className="text-gray-500 hover:text-primary transition-colors font-medium">
                  {t('NAV.CATALOG')}
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-gray-500 hover:text-primary transition-colors font-medium">
                  {t('NAV.SUPPORT')}
                </Link>
              </li>
              <li>
                <Link to="/creator" className="text-gray-500 hover:text-primary transition-colors font-medium">
                  {t('CREATOR.TITLE')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-gray-500 hover:text-primary transition-colors font-medium">
                  {t('NAV.LOGIN')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact and Community */}
          <div className="space-y-6">
            <h4 className="text-lg font-bold text-gray-900">{t('FOOTER.CONTACT')}</h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-gray-500">
                <Mail size={18} className="text-primary" />
                <span>hello@plasto.io</span>
              </li>
              <li className="flex items-center gap-3 text-gray-500">
                <MapPin size={18} className="text-primary" />
                <span>World Open Web</span>
              </li>
              <li className="pt-4 border-t border-gray-100">
                <h5 className="font-bold text-sm text-gray-400 uppercase tracking-widest mb-3">{t('FOOTER.COMMUNITY')}</h5>
                <p className="text-sm text-gray-500">Join our Discord to connect with over 10k students.</p>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-6">
            <h4 className="text-lg font-bold text-gray-900">{t('FOOTER.NEWSLETTER')}</h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              {t('FOOTER.NEWSLETTER_DESC')}
            </p>
            <div className="relative group">
              <input 
                type="email" 
                placeholder={t('FOOTER.NEWSLETTER_PLACEHOLDER')}
                className="w-full min-h-14 pl-4 pr-14 py-4 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-primary outline-none transition-all"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 min-h-10 min-w-10 p-2 bg-primary text-white rounded-lg hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Plasto. {t('HOME.SLOGAN')}
          </p>
          <div className="flex gap-8 text-sm font-medium">
            <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">{t('FOOTER.PRIVACY')}</a>
            <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">{t('FOOTER.TERMS')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
