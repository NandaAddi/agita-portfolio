"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import { fetcher } from "@/services/fetcher";
import { AchievementItem } from "@/common/types/achievements";
import { 
  BiPlus as PlusIcon, 
  BiEditAlt as EditIcon, 
  BiTrash as TrashIcon, 
  BiSave as SaveIcon, 
  BiX as CloseIcon,
  BiLoaderAlt as LoaderIcon,
  BiImageAdd as ImageIcon,
  BiLinkExternal as LinkIcon,
  BiMedal as MedalIcon,
  BiBuildings as OrgIcon,
  BiCalendar as CalendarIcon
} from "react-icons/bi";
import SpotlightCard from "@/common/components/elements/SpotlightCard";

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

const AchievementManager = () => {
  const { data: achievements, mutate, isLoading } = useSWR("/api/achievements", fetcher);
  const [editingAchievement, setEditingAchievement] = useState<Partial<AchievementItem> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>("");

  useEffect(() => {
    if (editingAchievement && !editingAchievement.id && editingAchievement.name) {
      setEditingAchievement(prev => prev ? { ...prev, slug: slugify(prev.name || "") } : null);
    }
  }, [editingAchievement?.name]);

  const handleEdit = (achievement: AchievementItem) => {
    setEditingAchievement(achievement);
    setSelectedFile(null);
    setPreviewUrl(achievement.image);
    setUploadStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreate = () => {
    setEditingAchievement({
      name: "",
      slug: "",
      issuing_organization: "",
      type: "Certificate",
      category: "Education",
      issue_date: new Date().toISOString().split('T')[0],
      url_credential: "",
      is_show: true,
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
    if (!confirm("Permanently archive this recognition?")) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/achievements?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Deletion failed");
      mutate();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAchievement) return;
    setIsSaving(true);

    try {
      if (selectedFile) {
        setUploadStatus("Optimizing visual asset...");
        const webpBlob = await convertToWebP(selectedFile);
        
        setUploadStatus("GitHub Repository Sync...");
        const formData = new FormData();
        formData.append("file", webpBlob, `${editingAchievement.slug}.webp`);
        formData.append("path", `public/images/achievements/${editingAchievement.slug}.webp`);
        formData.append("message", `Sync achievement: ${editingAchievement.name}`);

        const ghRes = await fetch("/api/github/upload", { method: "POST", body: formData });
        if (!ghRes.ok) throw new Error("Resource sync failed");
      }

      setUploadStatus("Committing to ledger...");
      const { image, ...dbPayload } = editingAchievement;
      
      const dbRes = await fetch("/api/admin/achievements", {
        method: "POST",
        body: JSON.stringify(dbPayload),
        headers: { "Content-Type": "application/json" }
      });
      
      if (!dbRes.ok) {
        const errorData = await dbRes.json();
        throw new Error(`DB Commit Failed: ${errorData.message}\nDetail: ${errorData.details}\nHint: ${errorData.hint}`);
      }

      setEditingAchievement(null);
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
      <p className="text-neutral-500 font-medium animate-pulse">Synchronizing Achievements Database...</p>
    </div>
  );

  return (
    <div className="space-y-12">
      {editingAchievement && (
        <SpotlightCard className="p-1 border-primary/20 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="bg-white dark:bg-neutral-900 rounded-[inherit] p-8">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <MedalIcon size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{editingAchievement.id ? "Edit Recognition" : "New Accomplishment"}</h3>
                  <p className="text-sm text-neutral-500">{editingAchievement.slug || "id-not-assigned"}</p>
                </div>
              </div>
              <button 
                onClick={() => setEditingAchievement(null)} 
                className="p-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all text-neutral-400"
              >
                <CloseIcon size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* Left Side: General Info */}
              <div className="space-y-8">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Formal Title</label>
                  <input 
                    value={editingAchievement.name || ""}
                    onChange={e => setEditingAchievement({...editingAchievement, name: e.target.value})}
                    placeholder="e.g. Certified Cloud Practitioner"
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all font-bold"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Classification</label>
                    <select 
                      value={editingAchievement.type}
                      onChange={e => setEditingAchievement({...editingAchievement, type: e.target.value})}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all font-bold text-sm"
                    >
                      {['Badge', 'Certificate', 'Trophy', 'Letter'].map(t => <option key={t} value={t} className="dark:bg-neutral-900">{t}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Domain</label>
                    <select 
                      value={editingAchievement.category}
                      onChange={e => setEditingAchievement({...editingAchievement, category: e.target.value})}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 focus:border-primary outline-none transition-all font-bold text-sm"
                    >
                      {['Education', 'Competition', 'Certification', 'Recognition', 'Organization'].map(c => <option key={c} value={c} className="dark:bg-neutral-900">{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Asset Reference</label>
                   <div className="relative group overflow-hidden rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 hover:border-primary/50 transition-all">
                      {previewUrl ? (
                         <img src={previewUrl} alt="Preview" className="w-full aspect-video object-cover" />
                      ) : (
                        <div className="aspect-video flex flex-col items-center justify-center p-6 text-neutral-400 group-hover:text-primary transition-colors">
                            <ImageIcon size={48} className="mb-2" />
                            <p className="text-sm font-medium text-center">Visual Verification Required</p>
                        </div>
                      )}
                      <input 
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                   </div>
                </div>
              </div>

              {/* Right Side: Verification & Meta */}
              <div className="space-y-8 lg:border-l lg:border-neutral-100 dark:lg:border-neutral-800 lg:pl-10">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Issuing Authority</label>
                  <div className="relative">
                    <OrgIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input 
                      value={editingAchievement.issuing_organization || ""}
                      onChange={e => setEditingAchievement({...editingAchievement, issuing_organization: e.target.value})}
                      placeholder="e.g. Google Cloud, Microsoft..."
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-12 pr-4 py-3 focus:border-primary outline-none transition-all font-bold text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Conferred Date</label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <input 
                        type="date"
                        value={editingAchievement.issue_date || ""}
                        onChange={e => setEditingAchievement({...editingAchievement, issue_date: e.target.value})}
                        className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-12 pr-4 py-3 focus:border-primary outline-none transition-all font-bold text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-primary/70 dark:text-primary/70">Registry Slug</label>
                    <input 
                      value={editingAchievement.slug || ""}
                      className="w-full bg-neutral-100 dark:bg-neutral-800/50 border border-transparent rounded-xl px-4 py-3 font-mono text-sm opacity-70 cursor-not-allowed"
                      readOnly
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Credential URL</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input 
                      value={editingAchievement.url_credential || ""}
                      onChange={e => setEditingAchievement({...editingAchievement, url_credential: e.target.value})}
                      placeholder="https://verify.example.com/..."
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-12 pr-4 py-3 focus:border-primary outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="p-6 bg-neutral-50 dark:bg-neutral-800/30 rounded-2xl space-y-4">
                  <label className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-100 dark:border-neutral-800 cursor-pointer hover:border-primary/50 transition-all">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium shrink-0">Public Attestation</span>
                      <span className="text-xs text-neutral-500 mt-1">Show on profile</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={editingAchievement.is_show}
                      onChange={e => setEditingAchievement({...editingAchievement, is_show: e.target.checked})}
                      className="w-5 h-5 accent-primary"
                    />
                  </label>
                </div>

                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="w-full flex flex-col items-center justify-center gap-1 bg-primary hover:bg-primary/90 text-neutral-900 h-14 rounded-xl transition-all disabled:opacity-50 font-semibold"
                >
                    <div className="flex items-center gap-2">
                      {isSaving ? <LoaderIcon className="animate-spin" size={20} /> : <SaveIcon size={20} />}
                      <span>{isSaving ? "Synchronizing..." : "Commit Recognition"}</span>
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
            <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Attestations</h3>
            <p className="text-sm text-neutral-500 mt-1">Found {achievements?.length || 0} Verified Records</p>
          </div>
          <button 
            onClick={handleCreate}
            className="group flex items-center gap-2 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all"
          >
            <PlusIcon size={20} />
            Add New Record
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements?.map((item: AchievementItem) => (
            <div 
              key={item.id} 
              className="group relative flex flex-col bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:shadow-xl hover:border-primary/50 transition-all duration-500"
            >
              <div className="relative aspect-video overflow-hidden">
                <img src={item.image} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-neutral-900/40" />
                <div className="absolute top-4 right-4 flex gap-2">
                   <span className="bg-primary/20 backdrop-blur-md text-primary text-xs font-semibold px-2 py-1 rounded border border-primary/30">{item.type}</span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 h-12">
                   <h4 className="font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-2 leading-tight">{item.name}</h4>
                   <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => handleEdit(item)} className="p-2 text-neutral-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all">
                        <EditIcon size={18} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 text-neutral-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all">
                        <TrashIcon size={18} />
                      </button>
                   </div>
                </div>
                <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                   <div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">{item.issuing_organization}</p>
                      <p className="text-xs text-neutral-400 mt-1">{item.issue_date}</p>
                   </div>
                   <div className="bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400">{item.category}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AchievementManager;
