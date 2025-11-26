import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Home, 
  Grid3x3, 
  MessageSquare, 
  Video, 
  User, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/marketplace', label: 'Marketplace', icon: Grid3x3 },
    { path: '/messages', label: 'Messages', icon: MessageSquare },
    { path: '/rains', label: 'Rains', icon: Video },
  ];

  const isActivePath = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-black border-b border-neutral-200 dark:border-neutral-700 z-50">
        <div className="container mx-auto h-full flex items-center justify-between px-6">
          {/* Logo */}
          <Link to="/dashboard" className="text-xl font-semibold">
            Ekoo Pocket
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 text-sm transition-colors duration-normal ${
                  isActivePath(item.path)
                    ? 'text-accent-500 dark:text-accent-300 font-medium'
                    : 'text-neutral-500 hover:text-black dark:hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5 stroke-[1.5px]" />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to={`/profile/${profile?.username}`}
              className="flex items-center space-x-2 text-sm text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
            >
              <User className="w-5 h-5 stroke-[1.5px]" />
              <span>{profile?.username}</span>
            </Link>
            <Link
              to="/settings"
              className="p-2 text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5 stroke-[1.5px]" />
            </Link>
            <button
              onClick={handleSignOut}
              className="p-2 text-neutral-500 hover:text-semantic-error transition-colors"
            >
              <LogOut className="w-5 h-5 stroke-[1.5px]" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 stroke-[1.5px]" />
            ) : (
              <Menu className="w-6 h-6 stroke-[1.5px]" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed top-16 left-0 right-0 bottom-0 bg-white dark:bg-black z-40 md:hidden">
          <div className="container mx-auto px-6 py-4 space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 p-3 rounded-natural border ${
                  isActivePath(item.path)
                    ? 'border-accent-500 dark:border-accent-300 text-accent-500 dark:text-accent-300'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-500'
                }`}
              >
                <item.icon className="w-5 h-5 stroke-[1.5px]" />
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4 space-y-4">
              <Link
                to={`/profile/${profile?.username}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 p-3 text-neutral-500"
              >
                <User className="w-5 h-5 stroke-[1.5px]" />
                <span>Profile</span>
              </Link>
              <Link
                to="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 p-3 text-neutral-500"
              >
                <Settings className="w-5 h-5 stroke-[1.5px]" />
                <span>Settings</span>
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-3 p-3 text-semantic-error w-full"
              >
                <LogOut className="w-5 h-5 stroke-[1.5px]" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
