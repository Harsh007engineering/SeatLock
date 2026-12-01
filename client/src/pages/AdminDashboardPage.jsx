import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import api from "../api/axios";
import AdminAnalytics from "../components/AdminAnalytics";
import AdminCheckIn from "../components/AdminCheckIn";
import AdminCreateEvent from "../components/AdminCreateEvent";
import { showToast } from "../utils/toast";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/analytics");
      setAnalytics(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load admin analytics.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10">
          <ShieldCheck className="h-5 w-5 text-[#10B981]" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#09090B] sm:text-3xl dark:text-[#FAFAFA]">
            Organizer Admin Console
          </h1>
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Live MongoDB aggregation metrics, event creation, and gate check-in verification.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-2xl border border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#121215]" />
      ) : (
        <AdminAnalytics analytics={analytics} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCreateEvent onCreated={loadAnalytics} />
        <AdminCheckIn />
      </div>
    </main>
  );
}
