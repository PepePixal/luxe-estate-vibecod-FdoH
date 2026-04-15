'use client';

import { useState, useTransition } from 'react';
import { togglePropertyActive } from './actions';

interface ToggleActiveButtonProps {
  propertyId: string;
  isActive: boolean;
  labelActivate: string;
  labelDeactivate: string;
}

export default function ToggleActiveButton({
  propertyId,
  isActive,
  labelActivate,
  labelDeactivate,
}: ToggleActiveButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticActive, setOptimisticActive] = useState(isActive);

  const handleToggle = () => {
    const next = !optimisticActive;
    setOptimisticActive(next); // optimistic UI
    startTransition(async () => {
      try {
        await togglePropertyActive(propertyId, optimisticActive);
      } catch {
        setOptimisticActive(!next); // revert on error
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      title={optimisticActive ? labelDeactivate : labelActivate}
      className={`p-2 rounded-lg transition-all ${
        optimisticActive
          ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
          : 'text-amber-500 hover:text-green-600 hover:bg-green-50'
      } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span className="material-icons text-xl">
        {optimisticActive ? 'visibility_off' : 'visibility'}
      </span>
    </button>
  );
}
