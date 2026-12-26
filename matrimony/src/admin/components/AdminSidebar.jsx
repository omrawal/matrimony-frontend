import { NavLink } from 'react-router-dom';
import { PermissionGate } from '../../components/PermissionGate';

const navigation = [
  {
    name: 'Dashboard',
    path: '/admin',
    icon: '📊',
    permissions: ['analytics.view'],
  },
  {
    name: 'Users',
    path: '/admin/users',
    icon: '👥',
    permissions: ['users.view'],
    children: [
      { name: 'All Users', path: '/admin/users', permissions: ['users.view'] },
      { name: 'Pending Verifications', path: '/admin/verifications', permissions: ['verifications.view'] },
      { name: 'Renewals', path: '/admin/renewals', permissions: ['renewals.view'] },
    ],
  },
  {
    name: 'Content',
    path: '/admin/content',
    icon: '🖼️',
    permissions: ['photos.view'],
    children: [
      { name: 'Photo Moderation', path: '/admin/photos', permissions: ['photos.view'] },
      { name: 'Event Gallery', path: '/admin/events', permissions: ['photos.view'] },
      { name: 'Success Stories', path: '/admin/success-stories', permissions: ['photos.view'] },
    ],
  },
  {
    name: 'Analytics',
    path: '/admin/analytics',
    icon: '📈',
    permissions: ['analytics.view'],
  },
  {
    name: 'Administration',
    path: '/admin/admin',
    icon: '⚙️',
    permissions: ['admin_users.view', 'admin_users.create', 'admin_groups.view', 'settings.view', 'audit_logs.view'],
    children: [
      { name: 'Admin Users', path: '/admin/admin/users', permissions: ['admin_users.view'] },
      { name: 'Manage Staff', path: '/admin/admin/staff', permissions: ['admin_users.view'] },
      { name: 'Create Staff User', path: '/admin/admin/groups', permissions: ['admin_users.create'] },
      { name: 'Groups & Permissions', path: '/admin/admin/groups', permissions: ['admin_groups.view'] },
      { name: 'Settings', path: '/admin/admin/settings', permissions: ['settings.view'] },
      { name: 'Audit Logs', path: '/admin/admin/audit-logs', permissions: ['audit_logs.view'] },
    ],
  },
];

export function AdminSidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 shrink-0 bg-white border-r border-border transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Admin navigation"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-white font-serif text-xl">B</span>
              </div>
              <div>
                <h1 className="font-serif font-bold text-primary text-lg">BSS Admin</h1>
                <p className="text-xs text-text/50">Brahman Seva Samaj</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 text-text/50 hover:text-text rounded-lg hover:bg-cream transition-colors"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto" aria-label="Main navigation">
            {navigation.map((section) => (
              <PermissionGate
                key={section.name}
                permissions={section.permissions}
                fallback={null}
              >
                {section.children ? (
                  <details className="group" open>
                    <summary className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-text/70 hover:bg-cream rounded-lg cursor-pointer list-none">
                      <span className="text-lg">{section.icon}</span>
                      <span className="flex-1">{section.name}</span>
                      <span className="text-text/40 transition-transform group-open:rotate-90">▸</span>
                    </summary>
                    <ul className="mt-1 ml-6 space-y-1 border-l border-border/50 pl-3">
                      {section.children.map((child) => (
                        <PermissionGate
                          key={child.name}
                          permissions={child.permissions}
                          fallback={null}
                        >
                          <li>
                            <NavLink
                              to={child.path}
                              onClick={onClose}
                              className={({ isActive }) =>
                                `flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
                                  isActive
                                    ? 'bg-primary text-white'
                                    : 'text-text/70 hover:bg-cream hover:text-text'
                                }`
                              }
                              aria-current={({ isActive }) => isActive ? 'page' : undefined}
                            >
                              <span className="text-base">{child.icon || '•'}</span>
                              {child.name}
                            </NavLink>
                          </li>
                        </PermissionGate>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <NavLink
                    to={section.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        isActive
                          ? 'bg-primary text-white'
                          : 'text-text/70 hover:bg-cream hover:text-text'
                      }`
                    }
                    aria-current={({ isActive }) => isActive ? 'page' : undefined}
                  >
                    <span className="text-lg">{section.icon}</span>
                    {section.name}
                  </NavLink>
                )}
              </PermissionGate>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border">
            <div className="text-xs text-text/50 text-center">
              <p>Brahman Seva Samaj</p>
              <p>51st Year of Service</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}