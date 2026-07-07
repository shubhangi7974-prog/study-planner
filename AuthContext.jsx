import React from 'react';
import { Link } from 'react-router-dom';
import { LuCompass } from 'react-icons/lu';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-900/40">
      <LuCompass size={30} />
    </div>
    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">404</h1>
    <p className="mt-2 text-slate-500 dark:text-slate-400">The page you're looking for doesn't exist.</p>
    <Link to="/dashboard" className="btn-primary mt-6">
      Go to Dashboard
    </Link>
  </div>
);

export default NotFound;
