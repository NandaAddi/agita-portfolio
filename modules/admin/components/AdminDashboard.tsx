"use client";

import React, { useState } from "react";
import AdminLayout from "./AdminLayout";
import ProjectManager from "./ProjectManager";
import AchievementManager from "./AchievementManager";
import { BiCollection as ProjectsIcon, BiAward as AchievementsIcon } from "react-icons/bi";
import SectionHeading from "@/common/components/elements/SectionHeading";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<"projects" | "achievements">("projects");

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-4 p-1 bg-neutral-100 dark:bg-neutral-800/50 rounded-2xl w-fit">
          <button 
            onClick={() => setActiveTab("projects")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === "projects" 
              ? "bg-white dark:bg-neutral-900 shadow-sm text-primary" 
              : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            }`}
          >
            <ProjectsIcon size={20} />
            Projects
          </button>
          <button 
            onClick={() => setActiveTab("achievements")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === "achievements" 
              ? "bg-white dark:bg-neutral-900 shadow-sm text-primary" 
              : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            }`}
          >
            <AchievementsIcon size={20} />
            Achievements
          </button>
        </div>

        {/* Manager Rendering */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === "projects" ? <ProjectManager /> : <AchievementManager />}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
