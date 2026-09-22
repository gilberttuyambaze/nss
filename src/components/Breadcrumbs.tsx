import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

type BreadcrumbEntry = {
  label: string;
  href?: string;
};

export function Breadcrumbs({ items }: { items: BreadcrumbEntry[] }) {
  const safeItems = items.filter(Boolean);

  if (!safeItems.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-600">
      <Link to="/" className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-nss-blue">
        <Home className="h-4 w-4" />
        Home
      </Link>

      {safeItems.map((item, index) => (
        <div key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
          <ChevronRight className="h-4 w-4 text-slate-400" />
          {item.href ? (
            <Link to={item.href} className="font-medium text-slate-600 transition-colors hover:text-nss-blue">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-slate-900">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}

export default Breadcrumbs;
