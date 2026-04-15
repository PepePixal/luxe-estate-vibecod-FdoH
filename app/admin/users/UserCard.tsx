'use client';

import React, { useState } from 'react';
import { updateUserRole } from './actions';
import Image from 'next/image';
import { useTranslation } from '../../i18n/I18nContext';

export function UserCard({ user }: { user: any }) {
  const { dictionary } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Derive styles based on role
  let roleBadgeClass = "bg-gray-100 text-gray-500 border-gray-100";
  let roleLabel = dictionary.admin.users.userCard.user;
  let isBold = false;

  if (user.role === 'admin') {
    roleBadgeClass = "bg-nordic-dark text-white border-nordic-dark shadow-md";
    roleLabel = dictionary.admin.users.userCard.administrator;
    isBold = true;
  } else if (user.role === 'broker') {
    roleBadgeClass = "bg-blue-50 text-blue-700 border-blue-100";
    roleLabel = dictionary.admin.users.userCard.broker;
  } else if (user.role === 'agent') {
    roleBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-100";
    roleLabel = dictionary.admin.users.userCard.agent;
  } else if (user.role === 'viewer') {
    roleBadgeClass = "bg-gray-50 text-gray-400 border-gray-100 italic";
    roleLabel = dictionary.admin.users.userCard.viewer;
  }

  async function handleRoleChange(newRole: string) {
    setIsUpdating(true);
    setIsOpen(false);
    await updateUserRole(user.id, newRole);
    setIsUpdating(false);
  }

  // Default image if missing profile info
  const profileImage = user.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuC56qX3A4ZIRCJqxha17327kptmQpANrrIT6CLj09DTQ7ZLjB0fF9cMlC1MCJKAs3hr5oUDilNrCcdzUdLAZtwX25YQblIBzVpUSa4XfyFc_WJDGvW0T1svVr884aNmze31Cl_2UkKik03EROGXyke1i6PuTAZaAtf8yMN8xLPJIAdQ5Gc1m_SqkCpADlwXPZ8fL-BWzj4Ck3PpZ1GjAGsyq9Ul9L3SmH_UnJzI-NbipFCmtQI2JJiB0TiUhogRjIBNn8TCUkubVhs";
  const displayName = user.display_name || user.email?.split('@')[0] || 'Unknown User';
  const displayEmail = user.email || 'No email provided';

  return (
    <div className={`user-card group relative rounded-xl p-5 shadow-sm border flex flex-col md:grid md:grid-cols-12 gap-4 items-center transition-colors
      ${user.role === 'admin' ? 'bg-white border-gray-100 z-10' : 'bg-white border-gray-100 hover:bg-emerald-50/30'}
    `}>
      {/* Details */}
      <div className="col-span-12 md:col-span-4 flex items-center w-full">
        <div className="relative flex-shrink-0 h-12 w-12 rounded-full overflow-hidden border-2 border-white">
          <Image
            src={profileImage}
            alt={displayName}
            fill
            sizes="56px"
            className={`object-cover ${user.role === 'viewer' ? 'grayscale' : ''}`}
          />
          {user.role !== 'viewer' && (
            <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white
              ${user.role === 'admin' ? 'bg-yellow-400' : 'bg-green-400'}`}
            ></span>
          )}
        </div>
        <div className="ml-4 overflow-hidden">
          <div className="text-sm font-bold text-nordic truncate">{displayName}</div>
          <div className="text-xs text-nordic/60 truncate">{displayEmail}</div>
          <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-gray-50 rounded text-nordic/50 group-hover:bg-white/50 transition-colors">
            ID: #{user.id.substring(0, 8).toUpperCase()}
          </div>
        </div>
      </div>

      {/* Role & Status */}
      <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
        <span className={`inline-flex items-center px-3 py-1.5 rounded-md text-[11px] border leading-none ${isBold ? 'font-bold tracking-wider' : 'font-semibold'} ${roleBadgeClass}`}>
          {roleLabel}
        </span>
        <div className="flex items-center text-xs text-nordic/60">
          <span className={`material-icons text-[14px] mr-1 ${user.role !== 'viewer' ? 'text-primary' : 'text-gray-400'}`}>
            {user.role !== 'viewer' ? 'check_circle' : 'remove_circle_outline'}
          </span>
          {user.role !== 'viewer' ? dictionary.admin.users.userCard.active : dictionary.admin.users.userCard.inactive}
        </div>
      </div>

      {/* Stats */}
      <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-nordic/40">{dictionary.admin.users.userCard.registered}</div>
          <div className="text-sm font-semibold text-nordic">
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
              ? 'bg-primary text-nordic-dark shadow-md hover:bg-primary-dark font-bold'
              : 'border border-gray-200 bg-transparent text-nordic/70 hover:border-nordic hover:text-nordic group-hover:bg-white group-hover:shadow-sm'
            }
          `}
        >
          {isUpdating ? dictionary.admin.users.userCard.updating : dictionary.admin.users.userCard.changeRole}
          <span className="material-icons text-[16px] ml-2">{isOpen ? 'expand_less' : 'expand_more'}</span>
        </button>

        {isOpen && (
          <div className="absolute top-full right-0 mt-2 w-48 rounded-lg shadow-xl bg-white ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right border border-gray-100">
            <div className="py-1">
              <button onClick={() => handleRoleChange('admin')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 hover:bg-gray-50 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 group-hover:text-primary">shield</span> {dictionary.admin.users.userCard.administrator}
              </button>
              <button onClick={() => handleRoleChange('broker')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 hover:bg-gray-50 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 group-hover:text-primary">business_center</span> {dictionary.admin.users.userCard.broker}
              </button>
              <button onClick={() => handleRoleChange('agent')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 hover:bg-gray-50 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 group-hover:text-primary">support_agent</span> {dictionary.admin.users.userCard.agent}
              </button>
              <button onClick={() => handleRoleChange('user')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-nordic/80 hover:bg-gray-50 hover:text-primary transition-colors">
                <span className="material-icons text-sm mr-3 text-nordic/40 group-hover:text-primary">person</span> {dictionary.admin.users.userCard.user} (Default)
              </button>
              <div className="border-t border-gray-100 my-1"></div>
              <button onClick={() => handleRoleChange('viewer')} className="w-full text-left group flex items-center px-4 py-3 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors">
                <span className="material-icons text-sm mr-3 text-red-400">block</span>
                {dictionary.admin.users.userCard.restrictAccess}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
