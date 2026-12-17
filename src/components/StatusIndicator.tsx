import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ImageOff,
  PackageCheck,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import { CollectionStatus, OrderStatus, PriorityLevel } from '../types/ecoloop';

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EAF2EE] text-[#2F5D46] p-4 text-center ${className}`}
      >
        <ImageOff className="w-6 h-6 mb-1.5 opacity-60" />
        <span className="text-xs font-medium leading-tight max-w-[160px] truncate">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const StatusText: React.FC<{ status: CollectionStatus | OrderStatus }> = ({ status }) => {
  let colorClass = 'text-[#2D4A3E]';
  let Icon = Clock;

  switch (status) {
    case 'Pending Verification':
      colorClass = 'text-[#B45309]';
      Icon = Clock;
      break;
    case 'Verified':
      colorClass = 'text-[#0F766E]';
      Icon = ShieldCheck;
      break;
    case 'Collector Assigned':
      colorClass = 'text-[#1D4ED8]';
      Icon = UserCheck;
      break;
    case 'Pickup Scheduled':
      colorClass = 'text-[#0369A1]';
      Icon = Truck;
      break;
    case 'Collected':
    case 'In Transit':
      colorClass = 'text-[#15803D]';
      Icon = Truck;
      break;
    case 'Weighed & Confirmed':
    case 'Preparing Dispatch':
      colorClass = 'text-[#15803D]';
      Icon = PackageCheck;
      break;
    case 'Completed':
    case 'Delivered':
    case 'Order Confirmed':
      colorClass = 'text-[#166534]';
      Icon = CheckCircle2;
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};

export const PriorityText: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
  if (priority === 'Urgent') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>Urgent Priority</span>
      </span>
    );
  }
  if (priority === 'Elevated') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B45309] whitespace-nowrap">
        <span>Elevated</span>
      </span>
    );
  }
  return <span className="text-xs font-medium text-[#526B5E] whitespace-nowrap">Standard</span>;
};
