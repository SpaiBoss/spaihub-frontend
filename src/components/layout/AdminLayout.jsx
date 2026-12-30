import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import BrandLogo from '../BrandLogo';
import LanguageToggle from '../LanguageToggle';
import { LocaleLink } from '../LocaleLink';
import { helpHref } from '../../i18n/paths';
import { useLocale } from '../../i18n/useLocale';
import { useTranslation } from 'react-i18next';

export function AdminGuard({ children }) {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    window.location.href = '/admin/login';
    return null;
  }
  return children;
}

function NavTabs({ links }) {
  const location = useLocation();
  return (
    <div className="flex flex-wrap gap-0">
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          title={l.label}
          className={`py-2.5 sm:py-3 px-2.5 sm:px-3.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
            location.pathname === l.to
              ? 'border-brand text-navy'
              : 'border-transparent text-navy/50 hover:text-navy'
          }`}
        >
          {l.short ? (
            <>
              <span className="sm:hidden">{l.short}</span>
              <span className="hidden sm:inline">{l.label}</span>
            </>
          ) : (
            l.label
          )}
        </NavLink>
      ))}
    </div>
  );
}

export function AdminLayout({ children, title, description }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation('admin');
  const { t: tc } = useTranslation('common');
  const { lang } = useLocale();
  const onContributorSection = location.pathname.startsWith('/admin/contributor');

  const PRIMARY_LINKS = [
    { to: '/admin/dashboard', label: t('nav.overview'), short: t('nav.home') },
    { to: '/admin/owners', label: t('nav.owners') },
    { to: '/admin/locations', label: t('nav.locations'), short: t('nav.sites') },
    { to: '/admin/transactions', label: t('nav.transactions'), short: t('nav.txns') },
    { to: '/admin/withdrawals', label: t('nav.withdrawals'), short: t('nav.wd') },
    { to: '/admin/portal-promos', label: t('nav.portalPromos'), short: t('nav.promos') },
    { to: '/admin/security', label: t('nav.security') },
  ];

  const CONTRIBUTOR_LINKS = [
    { to: '/admin/contributors', label: t('nav.people') },
    { to: '/admin/contributor-links', label: t('nav.links') },
    { to: '/admin/contributor-withdrawals', label: t('nav.payouts') },
  ];

  function logout() {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  }

  return (
    <div className="min-h-screen bg-surface-muted">
      <header className="bg-navy text-white px-5 py-3.5 flex items-center justify-between border-b border-navy-dark">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo theme="dark" textClassName="text-lg" />
          <span className="hidden sm:inline text-white/35 text-xs font-medium tracking-wide uppercase shrink-0">
            {t('badge')}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle compact className="text-white" />
          <LocaleLink
            to={helpHref('', lang)}
            className="text-sm text-white/60 hover:text-white font-medium transition-colors shrink-0"
          >
            {tc('nav.help')}
          </LocaleLink>
          <button
            type="button"
            onClick={logout}
            className="text-sm text-white/60 hover:text-white font-medium transition-colors shrink-0"
          >
            {t('signOut')}
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="px-2 sm:px-5 flex flex-col lg:flex-row lg:items-stretch lg:gap-4">
          <NavTabs links={PRIMARY_LINKS} />
          <div className="hidden lg:block w-px self-stretch bg-gray-200 my-2 shrink-0" aria-hidden />
          <div className="flex items-center gap-1 border-t border-gray-100 lg:border-t-0">
            <span
              className={`text-[10px] uppercase tracking-[0.16em] font-semibold px-2 shrink-0 ${
                onContributorSection ? 'text-brand' : 'text-navy/35'
              }`}
            >
              {t('contrib')}
            </span>
            <NavTabs links={CONTRIBUTOR_LINKS} />
          </div>
        </div>
      </nav>

      <main className="p-5 sm:p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
        <div className="mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-semibold text-navy tracking-tight">{title}</h2>
          {description && <p className="text-sm text-navy/55 mt-1.5 max-w-2xl leading-relaxed">{description}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}
