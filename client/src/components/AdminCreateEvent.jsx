import { useState } from "react";
import { Loader2, PlusCircle } from "lucide-react";
import api from "../api/axios";
import { showToast } from "../utils/toast";

const INITIAL = {
  title: "", description: "", category: "Tech", venue: "",
  date: "", imageUrl: "", rows: 5, cols: 8, vipPrice: 140, regularPrice: 70,
};

const INPUT_CLS =
  "sl-input mt-1 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#09090B] placeholder-[#52525B]/60 transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA] dark:placeholder-[#A1A1AA]/50 dark:focus:border-[#3B82F6]";

export default function AdminCreateEvent({ onCreated }) {
  const [form, setForm] = useState(INITIAL);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post("/admin/events", form);
      showToast(`Created "${res.data.event.title}" with ${res.data.seatsCreated} seats!`, "success");
      setForm(INITIAL);
      onCreated?.();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not create event.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none"
    >
      <div className="flex items-center gap-2">
        <PlusCircle className="h-5 w-5 text-[#2563EB] dark:text-[#3B82F6]" />
        <h2 className="font-display text-base font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          Create New Event &amp; Auto-Generate Seats
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-title" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">Title</label>
          <input id="ev-title" required value={form.title} onChange={update("title")} placeholder="AI Builders Night" className={INPUT_CLS} />
        </div>
        <div>
          <label htmlFor="ev-category" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">Category</label>
          <select id="ev-category" value={form.category} onChange={update("category")} className={INPUT_CLS}>
            {["Concert", "Tech", "Workshop", "Comedy"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ev-venue" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">Venue</label>
          <input id="ev-venue" required value={form.venue} onChange={update("venue")} placeholder="Horizon Hall" className={INPUT_CLS} />
        </div>
        <div>
          <label htmlFor="ev-date" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">Event Date &amp; Time</label>
          <input id="ev-date" type="datetime-local" required value={form.date} onChange={update("date")} className={INPUT_CLS} />
        </div>
      </div>

      <div>
        <label htmlFor="ev-desc" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">Description</label>
        <textarea id="ev-desc" rows={2} required value={form.description} onChange={update("description")} placeholder="Short description of the event..." className={INPUT_CLS} />
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { id: "ev-rows", label: "Rows (1–12)", field: "rows", min: 1, max: 12 },
          { id: "ev-cols", label: "Cols (1–16)", field: "cols", min: 1, max: 16 },
          { id: "ev-vip", label: "VIP ($)", field: "vipPrice", min: 1 },
          { id: "ev-reg", label: "Regular ($)", field: "regularPrice", min: 1 },
        ].map((cfg) => (
          <div key={cfg.id}>
            <label htmlFor={cfg.id} className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">{cfg.label}</label>
            <input id={cfg.id} type="number" min={cfg.min} max={cfg.max} required value={form[cfg.field]} onChange={update(cfg.field)} className={`${INPUT_CLS} font-mono tabular-nums`} />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="ev-img" className="block text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">Cover Image URL (optional)</label>
        <input id="ev-img" type="url" value={form.imageUrl} onChange={update("imageUrl")} placeholder="https://images.unsplash.com/..." className={INPUT_CLS} />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
        Publish Event ({Number(form.rows) * Number(form.cols) || 0} Seats)
      </button>
    </form>
  );
}
