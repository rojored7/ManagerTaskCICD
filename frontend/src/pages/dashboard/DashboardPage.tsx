import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  LogOut,
  CheckCircle,
  AlertCircle,
  Home,
  ListTodo,
  Settings,
  Menu,
  X,
  ChevronRight,
  Users,
  Calendar,
  BarChart,
  Bell
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  to: string;
  badge?: string;
  disabled?: boolean;
}

function NavItem({ icon: Icon, label, to, badge, disabled = false }: NavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === to;

  const content = (
    <>
      <Icon className="h-5 w-5 flex-shrink-0" />
      <span className="ml-3">{label}</span>
      {badge && (
        <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
          {badge}
        </span>
      )}
    </>
  );

  if (disabled) {
    return (
      <div className={clsx(
        'flex items-center px-3 py-2 text-sm font-medium rounded-lg cursor-not-allowed opacity-50',
        'text-gray-400'
      )}>
        {content}
        <span className="ml-auto text-xs text-gray-500">Coming Soon</span>
      </div>
    );
  }

  return (
    <Link
      to={to}
      className={clsx(
        'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
        isActive
          ? 'bg-primary-50 text-primary-700'
          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
      )}
    >
      {content}
    </Link>
  );
}

function UserProfile({ user, onLogout }: { user: { firstName: string; lastName: string; email: string; id?: string; isEmailVerified?: boolean; subscriptionPlan?: string } | null; onLogout: () => void }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsProfileOpen(!isProfileOpen)}
        className="w-full flex items-center px-3 py-2 text-sm rounded-lg hover:bg-gray-50 transition-colors"
      >
        <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div className="ml-3 flex-1 text-left">
          <p className="text-sm font-medium text-gray-900">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
        </div>
        <ChevronRight className={clsx(
          "h-4 w-4 text-gray-400 transition-transform",
          isProfileOpen && "rotate-90"
        )} />
      </button>

      {isProfileOpen && (
        <div className="mt-2 px-3 py-2 border-t border-gray-100">
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Plan:</span>
              <span className="font-medium text-gray-900 uppercase">
                {user?.subscriptionPlan || 'FREE'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status:</span>
              {user?.isEmailVerified ? (
                <span className="flex items-center text-green-600">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </span>
              ) : (
                <span className="flex items-center text-yellow-600">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Unverified
                </span>
              )}
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant="ghost"
            size="sm"
            className="w-full mt-3"
            data-testid="logout-button"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      )}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-sm">{description}</p>
    </div>
  );
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={clsx(
        "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <ListTodo className="w-5 h-5 text-white" />
              </div>
              <h1 className="ml-3 text-xl font-bold text-gray-900">Task Manager</h1>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1 rounded-md hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 overflow-y-auto">
            <div className="space-y-1">
              <NavItem icon={Home} label="Dashboard" to="/dashboard" />
              <NavItem icon={ListTodo} label="Tasks" to="/tasks" disabled badge="Sprint 2" />
              <NavItem icon={Calendar} label="Calendar" to="/calendar" disabled />
              <NavItem icon={Users} label="Team" to="/team" disabled />
              <NavItem icon={BarChart} label="Analytics" to="/analytics" disabled />
            </div>

            <div className="mt-8">
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Account
              </h3>
              <div className="mt-2 space-y-1">
                <NavItem icon={Settings} label="Settings" to="/settings" disabled />
                <NavItem icon={Bell} label="Notifications" to="/notifications" disabled badge="3" />
              </div>
            </div>
          </nav>

          {/* User Profile */}
          <div className="border-t border-gray-200 p-3">
            <UserProfile user={user} onLogout={handleLogout} />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <header className="bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md hover:bg-gray-100"
              >
                <Menu className="h-5 w-5 text-gray-500" />
              </button>
              <h2 className="ml-3 lg:ml-0 text-2xl font-semibold text-gray-900">
                Welcome back, {user?.firstName}!
              </h2>
            </div>

            {/* Desktop user menu */}
            <div className="hidden lg:flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-500 relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500"></span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <ListTodo className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                    <p className="text-2xl font-semibold text-gray-900">0</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-semibold text-gray-900">0</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <Calendar className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">In Progress</p>
                    <p className="text-2xl font-semibold text-gray-900">0</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Team Members</p>
                    <p className="text-2xl font-semibold text-gray-900">1</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* User Profile Card */}
            <Card className="mb-8 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="text-base font-medium text-gray-900">
                      {user?.firstName} {user?.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email Address</p>
                    <p className="text-base font-medium text-gray-900">{user?.email}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Subscription Plan</p>
                    <div className="flex items-center mt-1">
                      <span className="text-base font-medium text-gray-900 uppercase">
                        {user?.subscriptionPlan || 'FREE'}
                      </span>
                      {user?.subscriptionPlan === 'FREE' && (
                        <Button variant="outline" size="sm" className="ml-3">
                          Upgrade
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email Verification</p>
                    <div className="flex items-center mt-1">
                      {user?.isEmailVerified ? (
                        <>
                          <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                          <span className="text-green-600">Verified</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                          <span className="text-yellow-600">Pending Verification</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Empty State for Tasks */}
            <Card className="p-8">
              <EmptyState
                icon={ListTodo}
                title="No tasks yet"
                description="Task management features will be available in Sprint 2. Stay tuned for updates!"
              />
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}