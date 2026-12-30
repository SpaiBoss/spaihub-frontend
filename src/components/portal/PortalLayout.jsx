import PortalBrand, { PortalCredit, PortalWhatsAppSupport } from '../PortalBrand';
import LanguageToggle from '../LanguageToggle';

export function PortalShell({
  children,
  branding,
  supportWhatsApp,
  locationName,
  promosBelowCard,
  messagingMode = 'captive',
}) {
  const headerStyle = branding?.accentColor
    ? { backgroundColor: branding.accentColor }
    : undefined;

  return (
    <div className="min-h-[100dvh] bg-surface-muted flex flex-col">
      <header
        className={`shrink-0 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-20 text-center text-white ${
          branding?.accentColor ? '' : 'bg-navy'
        }`}
        style={headerStyle}
      >
        <div className="relative z-10 flex min-h-[5rem] items-center justify-center">
          <PortalBrand branding={branding} theme="dark" className="mx-auto" textClassName="text-2xl" />
          <div className="absolute right-0 top-0">
            <LanguageToggle compact className="text-white" />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-md flex-1 px-4 -mt-14 pb-[max(2rem,env(safe-area-inset-bottom))]">
        {children}
        {promosBelowCard ? <div className="mt-5">{promosBelowCard}</div> : null}
        <div className={promosBelowCard ? 'mt-6' : 'mt-5'}>
          <PortalWhatsAppSupport phone={supportWhatsApp} locationName={locationName} messagingMode={messagingMode} />
        </div>
        <PortalCredit />
      </main>
    </div>
  );
}

export function PortalCard({ children, className = '' }) {
  return (
    <div className={`card card-body animate-slide-up overflow-hidden ${className}`}>
      {children}
    </div>
  );
}