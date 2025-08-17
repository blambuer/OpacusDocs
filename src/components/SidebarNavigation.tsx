import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Key, 
  Database, 
  Shield, 
  Brain, 
  Zap, 
  Link as LinkIcon, 
  FileText,
  LayoutDashboard
} from 'lucide-react';

interface SidebarNavigationProps {
  isConnected: boolean;
}

export default function SidebarNavigation({ isConnected }: SidebarNavigationProps) {
  const location = useLocation();

  // Don't show sidebar on home page
  if (location.pathname === '/' || !isConnected) {
    return null;
  }

  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      description: 'Overview & stats',
      color: 'icon-dashboard'
    },
    {
      name: 'Key',
      path: '/udid',
      icon: Key,
      description: 'Decentralized identity',
      color: 'icon-key'
    },
    {
      name: 'Vault',
      path: '/data-pool',
      icon: Database,
      description: 'Encrypted data storage',
      color: 'icon-vault'
    },
    {
      name: 'Shard',
      path: '/marketplace',
      icon: Shield,
      description: 'Data tokenization',
      color: 'icon-shard'
    },
    {
      name: 'Echo',
      path: '/digital-twin',
      icon: Brain,
      description: 'Digital twin AI',
      color: 'icon-echo'
    },
    {
      name: 'Exchange',
      path: '/marketplace',
      icon: Zap,
      description: 'Trading platform',
      color: 'icon-exchange'
    },
    {
      name: 'Link',
      path: '/integrations',
      icon: LinkIcon,
      description: 'Platform connections',
      color: 'icon-link'
    },
    {
      name: 'Codex',
      path: '/docs',
      icon: FileText,
      description: 'Documentation',
      color: 'icon-codex'
    }
  ];

  if (!isConnected && location.pathname === '/') {
    return null;
  }

  return (
    <div className="sidebar-nav">
      <div className="mb-4">
        <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
          Navigation
        </h3>
      </div>
      
      <div className="space-y-1">
        {navigationItems.map((item) => {
          const isActive = location.pathname === item.path;
          const IconComponent = item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
            >
              <IconComponent className={item.color} />
              <div>
                <div className="font-medium">{item.name}</div>
                <div className="text-xs opacity-70">{item.description}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}