import React from 'react';
import { Check, X, Clock, Play } from 'lucide-react';
import Spinner from './Spinner';

const Badge = ({ status, children, size = 'md', showIcon = true }) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base'
  };

  const variants = {
    idle: {
      classes: 'bg-gray-100 text-gray-800',
      icon: Clock
    },
    running: {
      classes: 'bg-blue-100 text-blue-800',
      icon: null // Will show spinner
    },
    queued: {
      classes: 'bg-yellow-100 text-yellow-800',
      icon: Clock
    },
    pass: {
      classes: 'bg-green-100 text-green-800',
      icon: Check
    },
    fail: {
      classes: 'bg-red-100 text-red-800',
      icon: X
    }
  };

  const variant = variants[status] || variants.idle;
  const Icon = variant.icon;
  const classes = `${baseClasses} ${sizes[size]} ${variant.classes}`;

  return (
    <span className={classes}>
      {showIcon && (
        <>
          {status === 'running' ? (
            <Spinner size="sm" className="mr-1.5" color="blue" />
          ) : Icon ? (
            <Icon className="w-3 h-3 mr-1.5" />
          ) : null}
        </>
      )}
      {children || (status === 'running' ? 'EXECUTING' : 
                   status === 'pass' ? 'PASSED' :
                   status === 'fail' ? 'FAILED' :
                   status === 'queued' ? 'QUEUED' : 'IDLE')}
    </span>
  );
};

export default Badge;
