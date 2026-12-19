"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { AdminService } from "./types";

interface ServicesTabProps {
  services: AdminService[];
  onServicesChange: (next: AdminService[]) => void;
}

const EMPTY_FORM = {
  name: "",
  slug: "",
  category: "General Dentistry",
  description: "",
  seoDescription: "",
  duration: 30,
  price: 500,
  isActive: true,
};

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ServicesTab({ services, onServicesChange }: ServicesTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);

  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFeedback(null);
    setFormOpen(true);
  }

  function openEditForm(service: AdminService) {
    setEditingId(service._id);
    setForm({
      name: service.name,
      slug: service.slug,
      category: service.category,
      description: service.description,
      seoDescription: service.seoDescription,
      duration: service.duration,
      price: service.price,
      isActive: service.isActive,
    });
    setSlugTouched(true);
    setFeedback(null);
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const url = editingId
        ? `/api/admin/services/${editingId}`
        : "/api/admin/services";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Could not save treatment." });
        return;
      }

      const saved: AdminService = {
        ...data.service,
        _id: String(data.service._id),
      };

      if (editingId) {
        onServicesChange(services.map((s) => (s._id === editingId ? saved : s)));
        setFeedback({ type: "ok", text: `Updated "${saved.name}".` });
      } else {
        onServicesChange([saved, ...services]);
        setFeedback({ type: "ok", text: `Created "${saved.name}" (/services/${saved.slug}).` });
      }

      setFormOpen(false);
      setEditingId(null);
    } catch {
      setFeedback({ type: "err", text: "Network error while saving treatment." });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(service: AdminService) {
    setBusyId(service._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/services/${service._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !service.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Failed to update visibility." });
        return;
      }
      onServicesChange(
        services.map((s) =>
          s._id === service._id ? { ...s, isActive: !service.isActive } : s
        )
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(service: AdminService) {
    if (!confirm(`Permanently delete "${service.name}"? Past bookings keep their snapshot.`)) {
      return;
    }
    setBusyId(service._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/services/${service._id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ type: "err", text: data.error || "Failed to delete treatment." });
        return;
      }
      onServicesChange(services.filter((s) => s._id !== service._id));
      setFeedback({ type: "ok", text: `Deleted "${service.name}".` });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Dental Treatment Catalog ({services.length})
          </h2>
          <p className="text-xs text-slate-500">
            Every active treatment automatically powers a public SEO page and booking option.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Treatment</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border border-teal-200 bg-teal-50 text-teal-800"
              : "border border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Create / Edit Treatment Form */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              {editingId ? "Edit Dental Treatment" : "New Dental Treatment"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Treatment Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Pediatric Dental Checkup"
                value={form.name}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: nextName,
                    slug: slugTouched ? prev.slug : toSlug(nextName),
                  }));
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                SEO URL Slug (auto-generated)
              </label>
              <input
                type="text"
                placeholder="pediatric-dental-checkup"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <input
                type="text"
                required
                placeholder="General Dentistry, Cosmetic, Orthodontics..."
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Duration (min) *
                </label>
                <input
                  type="number"
                  required
                  min={15}
                  max={240}
                  step={15}
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                SEO Meta Description (max 160 chars)
              </label>
              <input
                type="text"
                maxLength={160}
                placeholder="Appears in Google search snippets for this treatment page"
                value={form.seoDescription}
                onChange={(e) =>
                  setForm({ ...form, seoDescription: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 rounded accent-teal-600"
              />
              Visible on public website & booking form
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{editingId ? "Save Changes" : "Create Treatment"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Services Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {services.map((service) => {
          const isBusy = busyId === service._id;
          return (
            <div
              key={service._id}
              className={`rounded-2xl border bg-white p-5 shadow-xs ${
                service.isActive
                  ? "border-slate-200"
                  : "border-slate-200 bg-slate-50/70 opacity-75"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                      {service.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        service.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {service.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {service.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    /services/{service.slug}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-slate-900">
                    ₹{service.price.toLocaleString("en-IN")}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    {service.duration} min
                  </p>
                </div>
              </div>

              {service.description && (
                <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                  {service.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                {service.isActive ? (
                  <Link
                    href={`/services/${service.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                  >
                    <span>View SEO Page</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400">Hidden from public</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleActive(service)}
                    title={service.isActive ? "Hide treatment" : "Activate treatment"}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {service.isActive ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Show</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEditForm(service)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(service)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}