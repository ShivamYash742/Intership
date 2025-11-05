export default function UnauthorizedPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-sky-50 dark:bg-slate-900">
      <div className="text-center p-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Access Denied</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">You do not have permission to view this page.</p>
      </div>
    </div>
  );
}
