import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Users, 
  PlusCircle,
  BookOpen,
  Trophy
} from 'lucide-react';

interface SidebarProps {
  role: 'student' | 'teacher';
}

export function Sidebar({ role }: SidebarProps) {
  const location = useLocation();

  const studentLinks = [
    { to: '/student/dashboard', icon: BookOpen, label: 'Dashboard' },
    { to: '/student/chat', icon: MessageSquare, label: 'AI Tutor' },
    { to: '/student/tests', icon: FileText, label: 'Tests' },
    { to: '/student/results', icon: Trophy, label: 'Results' },
  ];

  const teacherLinks = [
    { to: '/teacher/dashboard', icon: BarChart3, label: 'Dashboard' },
    { to: '/teacher/create-test', icon: PlusCircle, label: 'Create Test' },
    { to: '/teacher/tests', icon: FileText, label: 'My Tests' },
    { to: '/teacher/analytics', icon: Users, label: 'Student Analytics' },
  ];

  const links = role === 'student' ? studentLinks : teacherLinks;

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {role === 'student' ? 'Student Portal' : 'Teacher Portal'}
        </h2>
        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}