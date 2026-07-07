import React from 'react';

const Spinner = ({ size = 'h-5 w-5', className = '' }) => (
  <div
    className={`${size} animate-spin rounded-full border-2 border-white/30 border-t-white ${className}`}
  />
);

export default Spinner;
