'use client';

import React, { useState } from 'react';
import { updateUserRole } from './actions';
import Image from 'next/image';

export function UserCard({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Derive styles based on role
  let roleBadgeClass = "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400";
  let roleLabel = "User";

  if (user.role === 'admin') {
    roleBadgeClass = "bg-nordic text-white dark:bg-primary/50";
    roleLabel = "Administrator";
  } else if (user.role === 'broker' || user.role === 'agent') {
    roleBadgeClass = "bg-primary/10 text-primary dark:bg-primary/20 dark:text-gray-200";
    roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);
  }

  async function handleRoleChange(newRole: string) {
    setIsUpdating(true);
    setIsOpen(false);
    await updateUserRole(user.id, newRole);
    setIsUpdating(false);
  }

  // Default image if missing profile info
  const profileImage = "https://lh3.googleusercontent.com/aida-public/AB6AXuC56qX3A4ZIRCJqxha17327kptmQpANrrIT6CLj09DTQ7ZLjB0fF9cMlC1MCJKAs3hr5oUDilNrCcdzUdLAZtwX25YQblIBzVpUSa4XfyFc_WJDGvW0T1svVr884aNmze31Cl_2UkKik03EROGXyke1i6PuTAZaAtf8yMN8xLPJIAdQ5Gc1m_SqkCpADlwXPZ8fL-BWzj4Ck3PpZ1GjAGsyq9Ul9L3SmH_UnJzI-NbipFCmtQI2JJiB0TiUhogRjIBNn8TCUkubVhs";
  // We extract username from email fallback
  const displayName = user.email?.split('@')[0] || 'Unknown User';
  const displayEmail = user.email || 'No email provided';

  return (
    <div className={`user-card group relative rounded-xl p-5 shadow-sm border flex flex-col md:grid md:grid-cols-12 gap-4 items-center transition-colors
      ${user.role === 'admin' ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 z-10' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:bg-active-green/50 dark:hover:bg-primary/10'}
    `}>
      {/* Details */}
      <div className="col-span-12 md:col-span-4 flex items-center w-full">
        <div className="relative flex-shrink-0 h-12 w-12 rounded-full overflow-hidden border-2 border-white dark:border-primary">
          <Image
            src={profileImage}
            alt={displayName}
            fill
            className={`object-cover ${user.role === 'viewer' ? 'grayscale' : ''}`}
          />
          {user.role !== 'viewer' && (
            <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white
              ${user.role === 'admin' ? 'bg-yellow-400' : 'bg-green-400'}`}
            ></span>
          )}
        </div>
        <div className="ml-4 overflow-hidden">
          <div className="text-sm font-bold text-nordic dark:text-white truncate">{displayName}</div>
          <div className="text-xs text-nordic/60 dark:text-gray-400 truncate">{displayEmail}</div>
          <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-gray-50 dark:bg-white/10 rounded text-nordic/50 dark:text-gray-400 group-hover:bg-white/50 transition-colors">
            ID: #{user.id.substring(0,8).toUpperCase()}
          </div>
        </div>
      </div>

      {/* Role & Status */}
      <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${roleBadgeClass}`}>
          {roleLabel}
        </span>
        <div className="flex items-center text-xs text-nordic/60 dark:text-gray-400">
          <span className={`material-icons text-[14px] mr-1 ${user.role !== 'viewer' ? 'text-primary' : 'text-gray-400'}`}>
            {user.role !== 'viewer' ? 'check_circle' : 'remove_circle_outline'}
          </span>
          {user.role !== 'viewer' ? 'Active' : 'Inactive'}
        </div>
      </div>

      {/* Stats */}
      <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-nordic/40">Registered</div>
          <div className="text-sm font-semibold text-nordic dark:text-white">
            {new Date(user.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="col-span-12 md:col-span-2 w-full flex justify-end relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={isUpdating}
          className={`inline-flex items-center px-4 py-2 text-xs font-medium rounded-lg focus:outline-none transition-colors w-full md:w-auto justify-center
            ${user.role === 'admin'
              ? 'bg-primary text-white shadow-md hover:bg-primary-dark'
              : 'border border-gray-200 dark:border-gray-600 bg-transparent text-nordic/70 dark:text-gray-300 hover:border-nordic hover:text-nordic dark:hover:text-white dark:hover:border-gray-400 group-hover:bg-white group-hover:shadow-sm'
            }
          `}
        >
          {isUpdating ? 'Updating...' : 'Change Role'}
          <span className="material-icons text-[16px] ml-2">{isOpen ? 'expand_less' : 'expand_more'}</span>
        </button>

        {isOpen && (
          <div className="absolute top-full right-0 mt-2 w-48 rounded-lg shadow-xl bg-white dark:bg-[#19322F] ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right border border-gray-100 dark:border-gray-700">
            <div className="py-1">
              <button onClick={() => handleRoleChange('admin')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 dark:text-white/70 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 dark:text-white/50 group-hover:text-primary">shield</span> Administrator
              </button>
              <button onClick={() => handleRoleChange('broker')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 dark:text-white/70 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 dark:text-white/50 group-hover:text-primary">business_center</span> Broker
              </button>
              <button onClick={() => handleRoleChange('agent')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 dark:text-white/70 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 dark:text-white/50 group-hover:text-primary">support_agent</span> Agent
              </button>
              <button onClick={() => handleRoleChange('user')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 dark:text-white/70 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 dark:text-white/50 group-hover:text-primary">person</span> User (Default)
              </button>
              <div className="border-t border-gray-100 dark:border-white/10 my-1"></div>
              <button onClick={() => handleRoleChange('viewer')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-100 transition-colors">
                <span className="material-icons text-sm mr-3 text-red-400 dark:text-red-300">block</span>
                Restrict Access
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
