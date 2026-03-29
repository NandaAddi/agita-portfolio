"use client";

import React from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { BiLockAlt as LockIcon, BiLogOut as LogoutIcon, BiCategory as DashboardIcon } from "react-icons/bi";
import { FaGoogle, FaGithub } from "react-icons/fa";

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { data: session, status } = useSession();

  if (status === "loading") return <div className="flex h-[400px] items-center justify-center animate-pulse text-lg">Authenticating...</div>;

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-700">
        <div className="w-full max-w-md space-y-8 rounded-3xl border border-neutral-200 bg-white p-10 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <LockIcon size={32} />
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              Admin Area
            </h2>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Exclusive hub for Instructional Content Management.
            </p>
          </div>
          <div className="space-y-4">
             <button
              onClick={() => signIn("google")}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-neutral-900 px-4 py-4 text-white transition-all hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
            >
              <FaGoogle className="text-xl" />
              <span className="font-bold">Login with Google</span>
            </button>
             <button
              onClick={() => signIn("github")}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-neutral-900 px-4 py-4 text-neutral-900 transition-all hover:bg-neutral-900 hover:text-white dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-neutral-900"
            >
              <FaGithub className="text-xl" />
              <span className="font-bold">Login with GitHub</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">System Control</h1>
          <p className="mt-1 text-sm text-neutral-500">Authorized: {session?.user?.email}</p>
        </div>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 rounded-lg bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-500 transition-all hover:bg-rose-500 hover:text-white"
        >
          <LogoutIcon size={18} />
          Safe Exit
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-4">
        {/* Sidebar Nav */}
        <aside className="space-y-3 lg:col-span-1">
          <div className="flex items-center gap-3 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 p-3 border border-transparent hover:border-primary/30 transition-all group">
            <div className="p-2 rounded-lg bg-primary/20 text-primary transition-transform">
              <DashboardIcon size={20} />
            </div>
             <span className="font-medium text-sm text-neutral-700 dark:text-neutral-300">Management Central</span>
          </div>
        </aside>

        {/* Content */}
        <main className="lg:col-span-3">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
