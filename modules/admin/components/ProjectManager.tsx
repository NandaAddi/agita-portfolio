"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import { fetcher } from "@/services/fetcher";
import { ProjectItem } from "@/common/types/projects";
import { 
  BiPlus as PlusIcon, 
  BiEditAlt as EditIcon, 
  BiTrash as TrashIcon, 
  BiSave as SaveIcon, 
  BiX as CloseIcon,
  BiLoaderAlt as LoaderIcon,
  BiChevronRight as ArrowIcon,
  BiImageAdd as ImageIcon,
  BiLinkExternal as LinkIcon,
  BiCodeAlt as CodeIcon
} from "react-icons/bi";
import SpotlightCard from "@/common/components/elements/SpotlightCard";
import RichTextEditor from "@/common/components/elements/RichTextEditor";

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

const ProjectManager = () => {
  const { data: projects, mutate, isLoading } = useSWR("/api/projects", fetcher);
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>("");

  useEffect(() => {
    if (editingProject && !editingProject.id && editingProject.title) {
      setEditingProject(prev => prev ? { ...prev, slug: slugify(prev.title || "") } : null);
    }
  }, [editingProject?.title]);

  const handleEdit = (project: ProjectItem) => {
    setEditingProject(project);
    setSelectedFile(null);
    setPreviewUrl(project.image);
    setUploadStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreate = () => {
    setEditingProject({
      title: "",
      slug: "",
      description: "",
      content: "",
      stacks: [],
      link_demo: "",
      link_github: "",
      is_show: true,
      is_featured: false,
    });
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const convertToWebP = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0);
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Conversion failed"));
          }, "image/webp", 0.85);
        };
      };
      reader.onerror = reject;
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this project permanently?")) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete");
      mutate();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setIsSaving(true);

    try {
      if (selectedFile) {
        setUploadStatus("Processing image...");
        const webpBlob = await convertToWebP(selectedFile);
        
        setUploadStatus("Syncing asset...");
        const formData = new FormData();
        formData.append("file", webpBlob, `${editingProject.slug}.webp`);
        formData.append("path", `public/images/projects/${editingProject.slug}.webp`);
        formData.append("message", `Sync asset: ${editingProject.title}`);

        const ghRes = await fetch("/api/github/upload", { method: "POST", body: formData });
        if (!ghRes.ok) throw new Error("Asset sync failed");
      }

      setUploadStatus("Saving to database...");
      const { image, ...dbPayload } = editingProject;
      
      const dbRes = await fetch("/api/admin/projects", {
        method: "POST",
        body: JSON.stringify(dbPayload),
        headers: { "Content-Type": "application/json" }
      });
      
      if (!dbRes.ok) {
        const errorData = await dbRes.json();
        throw new Error(`DB Sync Failed: ${errorData.message}\nDetail: ${errorData.details}\nHint: ${errorData.hint}`);
      }

      setEditingProject(null);
      mutate();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
      setUploadStatus("");
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <LoaderIcon className="animate-spin text-primary" size={40} />
      <p className="text-neutral-500 font-medium animate-pulse">Initializing Projects Module...</p>
    </div>
  );

  return (
    <div className="space-y-12">
      {editingProject && (
        <SpotlightCard className="p-1 border-primary/20 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="bg-white dark:bg-neutral-900 rounded-[inherit] p-8">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  {editingProject.id ? <EditIcon size={24} /> : <PlusIcon size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{editingProject.id ? "Edit Project" : "New Project Discovery"}</h3>
                  <p className="text-sm text-neutral-500">{editingProject.slug || "no-slug-yet"}</p>
                </div>
              </div>
              <button 
                onClick={() => setEditingProject(null)} 
                className="p-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
              >
                <CloseIcon size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Left Column: Core Data */}
              <div className="lg:col-span-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Project Identifier (Title)</label>
                    <input 
                      value={editingProject.title || ""}
                      onChange={e => setEditingProject({...editingProject, title: e.target.value})}
                      placeholder="e.g. Nexus Protocol"
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all font-bold"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-primary/70 dark:text-primary/70">System Slug (Auto)</label>
                    <input 
                      value={editingProject.slug || ""}
                      onChange={e => setEditingProject({...editingProject, slug: e.target.value})}
                      className="w-full bg-neutral-100 dark:bg-neutral-800/50 border border-transparent rounded-xl px-4 py-3 font-mono text-sm opacity-70 cursor-not-allowed"
                      readOnly
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Short Narrative (Meta)</label>
                  <textarea 
                    value={editingProject.description || ""}
                    onChange={e => setEditingProject({...editingProject, description: e.target.value})}
                    placeholder="Brief overview for cards..."
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all min-h-[80px] text-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
                    Detailed Content (Rich Editor)
                    <CodeIcon className="text-primary" />
                  </label>
                  <RichTextEditor 
                    content={editingProject.content || ""}
                    onChange={markdown => setEditingProject({...editingProject, content: markdown})}
                    placeholder="Full case study or technical details..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Live Demo Access</label>
                    <div className="relative">
                      <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <input 
                        value={editingProject.link_demo || ""}
                        onChange={e => setEditingProject({...editingProject, link_demo: e.target.value})}
                        placeholder="https://example.com"
                        className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-12 pr-4 py-3 focus:border-primary outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Reference Link</label>
                    <div className="relative">
                      <CodeIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <input 
                        value={editingProject.link_github || ""}
                        onChange={e => setEditingProject({...editingProject, link_github: e.target.value})}
                        placeholder="https://..."
                        className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-12 pr-4 py-3 focus:border-primary outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Meta & Media */}
              <div className="lg:col-span-4 space-y-8 lg:border-l lg:border-neutral-100 dark:lg:border-neutral-800 lg:pl-10">
                <div className="space-y-4">
                   <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Asset Pipeline</label>
                   <div className="relative group overflow-hidden rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 hover:border-primary/50 transition-all">
                      {previewUrl ? (
                         <img src={previewUrl} alt="Preview" className="w-full aspect-video object-cover" />
                      ) : (
                        <div className="aspect-video flex flex-col items-center justify-center p-6 text-neutral-400 group-hover:text-primary transition-colors">
                            <ImageIcon size={48} className="mb-2" />
                            <p className="text-sm font-medium text-center">Reference Image Required</p>
                        </div>
                      )}
                      <input 
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      {previewUrl && (
                        <div className="absolute inset-0 bg-neutral-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all pointer-events-none">
                            <p className="text-white text-sm font-medium">Update Asset</p>
                        </div>
                      )}
                   </div>
                   <p className="text-xs text-neutral-500 mt-2">System will auto-optimize to .webp and sync to storage on save.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Tools & Methods (Comma Split)</label>
                  <input 
                    value={editingProject.stacks?.join(", ") || ""}
                    onChange={e => setEditingProject({...editingProject, stacks: e.target.value.split(",").map(s => s.trim()).filter(s => s !== "")})}
                    placeholder="Canva, Asana, Word..."
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all text-sm font-medium"
                  />
                </div>

                <div className="p-6 bg-neutral-50 dark:bg-neutral-800/30 rounded-2xl space-y-4">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Visibility Control</label>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-100 dark:border-neutral-800 cursor-pointer hover:border-primary/50 transition-all">
                      <span className="text-sm font-medium">Public Release</span>
                      <input 
                        type="checkbox"
                        checked={editingProject.is_show}
                        onChange={e => setEditingProject({...editingProject, is_show: e.target.checked})}
                        className="w-5 h-5 accent-primary"
                      />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-100 dark:border-neutral-800 cursor-pointer hover:border-primary/50 transition-all">
                      <span className="text-sm font-medium">Featured Highlight</span>
                      <input 
                        type="checkbox"
                        checked={editingProject.is_featured}
                        onChange={e => setEditingProject({...editingProject, is_featured: e.target.checked})}
                        className="w-5 h-5 accent-primary"
                      />
                    </label>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="w-full flex flex-col items-center justify-center gap-1 bg-primary hover:bg-primary/90 text-neutral-900 h-14 rounded-xl transition-all disabled:opacity-50 font-semibold"
                >
                    <div className="flex items-center gap-2">
                      {isSaving ? <LoaderIcon className="animate-spin" size={20} /> : <SaveIcon size={20} />}
                      <span>{isSaving ? "Syncing..." : "Publish Item"}</span>
                    </div>
                    {uploadStatus && <span className="text-neutral-900/70 text-xs">{uploadStatus}</span>}
                </button>
              </div>
            </form>
          </div>
        </SpotlightCard>
      )}

      {/* List Area */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div>
            <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Projects</h3>
            <p className="text-sm text-neutral-500 mt-1">Total: {projects?.length || 0} projects</p>
          </div>
          <button 
            onClick={handleCreate}
            className="group flex items-center gap-2 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all"
          >
            <PlusIcon size={20} />
            New Project
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project: ProjectItem) => (
            <div 
              key={project.id} 
              className="group relative flex flex-col bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:shadow-2xl hover:border-primary/50 transition-all duration-500"
            >
              <div className="relative aspect-video overflow-hidden">
                <img src={project.image} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent opacity-60" />
                <div className="absolute top-4 right-4 flex gap-2">
                   {project.is_featured && <span className="bg-primary/20 backdrop-blur-md text-primary text-xs font-semibold px-2 py-1 rounded border border-primary/30">Featured</span>}
                   {!project.is_show && <span className="bg-neutral-900/40 backdrop-blur-md text-neutral-200 text-xs font-semibold px-2 py-1 rounded border border-neutral-500/50">Draft</span>}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 h-12">
                   <h4 className="font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-2 leading-tight">{project.title}</h4>
                   <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => handleEdit(project)} className="p-2 text-neutral-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all">
                        <EditIcon size={18} />
                      </button>
                      <button onClick={() => handleDelete(project.id)} className="p-2 text-neutral-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all">
                        <TrashIcon size={18} />
                      </button>
                   </div>
                </div>
                <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                   <p className="text-xs text-neutral-400 font-mono mb-2">{project.slug}</p>
                   <div className="flex flex-wrap gap-2">
                      {project.stacks.slice(0, 3).map(s => <span key={s} className="px-2 py-1 bg-neutral-100 dark:bg-neutral-800 rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400">{s}</span>)}
                      {project.stacks.length > 3 && <span className="px-2 py-1 text-xs font-medium text-neutral-500">+{project.stacks.length - 3}</span>}
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectManager;
