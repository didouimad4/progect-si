"use client";

import { useEffect, useMemo, useState } from "react";

type Client = { id: number; name: string; phone?: string; email?: string };
type Destination = { id: number; city: string };
type Driver = { id: number; fullName: string };

type Expedition = {
  id: number;
  status: Status;
  weight: number;
  amountHT: number;
  typeService: "STANDARD" | "EXPRESS";
  createdAt: string;
  destination?: { city: string };
  client?: { id: number; name: string };
  Driver?: { id: number; fullName: string };
};

type FormState = {
  clientId: string;
  destinationId: string;
  typeService: "STANDARD" | "EXPRESS";
  driverid: string;
  weight: string;
};

const STATUSES = ["SORTING_CENTER", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED"] as const;
type Status = (typeof STATUSES)[number];

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CreateShipment() {
  // dropdown lists
  const [clients, setClients] = useState<Client[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  // expeditions table
  const [expeditions, setExpeditions] = useState<Expedition[]>([]);

  const [form, setForm] = useState<FormState>({
    clientId: "",
    destinationId: "",
    typeService: "STANDARD",
    driverid: "",
    weight: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // status editing
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftStatus, setDraftStatus] = useState<Status>("SORTING_CENTER");

  const serviceTypes = useMemo(
    () => [
      { id: "STANDARD", label: "Standard (محلي)" },
      { id: "EXPRESS", label: "Express (سريع)" },
    ],
    []
  );

  const loadAll = async () => {
    try {
      const [c, d, dr, ex] = await Promise.all([
        fetch(`${API}/api/clients`).then((r) => r.json()),
        fetch(`${API}/api/destinations`).then((r) => r.json()),
        fetch(`${API}/api/drivers`).then((r) => r.json()),
        fetch(`${API}/api/expeditions`).then((r) => r.json()),
      ]);
      setClients(c);
      setDestinations(d);
      setDrivers(dr);
      setExpeditions(ex);
    } catch {
      setMsg({ type: "error", text: "Failed to load data from server." });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleChange = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    const newErrors: Partial<Record<keyof FormState, string>> = {};
    if (!form.clientId) newErrors.clientId = "Client is required";
    if (!form.destinationId) newErrors.destinationId = "Destination is required";
    if (!form.typeService) newErrors.typeService = "Service is required";
    if (!form.driverid) newErrors.driverid = "Driver is required";
    if (!form.weight) newErrors.weight = "Weight is required";

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/expeditions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: form.clientId,
          destinationId: form.destinationId,
          driverid: form.driverid,
          typeService: form.typeService,
          weight: form.weight,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMsg({ type: "error", text: data.message || "Create expedition failed." });
        return;
      }

      setMsg({ type: "success", text: `Expedition created (id: ${data.id})` });
      setForm((p) => ({ ...p, weight: "" })); // keep selections, clear weight
      await loadAll(); // refresh table
    } catch {
      setMsg({ type: "error", text: "Server unreachable." });
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setForm({
      clientId: "",
      destinationId: "",
      typeService: "STANDARD",
      driverid: "",
      weight: "",
    });
    setErrors({});
    setMsg(null);
  };

  const statusBadgeClass = (s?: Status) => {
    if (!s) return "bg-gray-100 text-gray-700";
    if (s === "DELIVERED") return "bg-emerald-100 text-emerald-700";
    if (s === "FAILED") return "bg-rose-100 text-rose-700";
    if (s === "OUT_FOR_DELIVERY") return "bg-amber-100 text-amber-700";
    return "bg-sky-100 text-sky-700";
  };

  const startEdit = (expedition: Expedition) => {
    setEditingId(expedition.id);
    setDraftStatus(expedition.status || "SORTING_CENTER");
  };

  const statusEndpoint = (id: number, s: Status) => {
    const map: Record<Status, string> = {
      SORTING_CENTER: "sorting-center",
      OUT_FOR_DELIVERY: "out-for-delivery",
      DELIVERED: "delivered",
      FAILED: "failed",
    };
    return `${API}/api/expeditions/${id}/${map[s]}`;
  };

  const saveStatus = async () => {
    if (!editingId) return;

    setMsg(null);
    try {
      const res = await fetch(statusEndpoint(editingId, draftStatus), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ type: "error", text: data.message || "Status update failed." });
        return;
      }

      setMsg({ type: "success", text: "Status updated." });
      setEditingId(null);
      await loadAll();
    } catch {
      setMsg({ type: "error", text: "Server unreachable." });
    }
  };

  const deleteExpedition = async (id: number) => {
    if (!confirm("Delete this expedition?")) return;

    setMsg(null);
    try {
      const res = await fetch(`${API}/api/expeditions/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMsg({ type: "error", text: data.message || "Delete failed." });
        return;
      }

      setMsg({ type: "success", text: "Expedition deleted." });
      await loadAll();
    } catch {
      setMsg({ type: "error", text: "Server unreachable." });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Create Expédition</h1>
          <p className="text-sm text-gray-600 mt-1">Create expedition and manage status in the list.</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          {msg && (
            <div
              className={`mb-5 text-sm p-3 rounded-lg border ${
                msg.type === "success"
                  ? "bg-green-50 text-green-700 border-green-100"
                  : "bg-red-50 text-red-700 border-red-100"
              }`}
            >
              {msg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
              <select
                value={form.clientId}
                onChange={(e) => handleChange("clientId", e.target.value)}
                className={`w-full border p-3 rounded-lg bg-white text-gray-900 transition
                  focus:outline-none focus:ring-2 focus:ring-gray-900/10
                  ${errors.clientId ? "border-red-400" : "border-gray-300 focus:border-gray-400"}`}
              >
                <option value="" disabled>Select client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} (#{c.id})</option>
                ))}
              </select>
              {errors.clientId && <p className="mt-1 text-xs text-red-600">{errors.clientId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <select
                value={form.destinationId}
                onChange={(e) => handleChange("destinationId", e.target.value)}
                className={`w-full border p-3 rounded-lg bg-white text-gray-900 transition
                  focus:outline-none focus:ring-2 focus:ring-gray-900/10
                  ${errors.destinationId ? "border-red-400" : "border-gray-300 focus:border-gray-400"}`}
              >
                <option value="" disabled>Select destination</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.city} (#{d.id})</option>
                ))}
              </select>
              {errors.destinationId && <p className="mt-1 text-xs text-red-600">{errors.destinationId}</p>}
            </div>

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type de service</label>
                <select
                  value={form.typeService}
                  onChange={(e) => handleChange("typeService", e.target.value)}
                  className={`w-full border p-3 rounded-lg bg-white text-gray-900 transition
                    focus:outline-none focus:ring-2 focus:ring-gray-900/10
                    ${errors.typeService ? "border-red-400" : "border-gray-300 focus:border-gray-400"}`}
                >
                  {serviceTypes.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                {errors.typeService && <p className="mt-1 text-xs text-red-600">{errors.typeService}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Driver</label>
                <select
                  value={form.driverid}
                  onChange={(e) => handleChange("driverid", e.target.value)}
                  className={`w-full border p-3 rounded-lg bg-white text-gray-900 transition
                    focus:outline-none focus:ring-2 focus:ring-gray-900/10
                    ${errors.driverid ? "border-red-400" : "border-gray-300 focus:border-gray-400"}`}
                >
                  <option value="" disabled>Select driver</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>{d.fullName} (#{d.id})</option>
                  ))}
                </select>
                {errors.driverid && <p className="mt-1 text-xs text-red-600">{errors.driverid}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.weight}
                  onChange={(e) => handleChange("weight", e.target.value)}
                  placeholder="ex: 2.5"
                  className={`w-full border p-3 rounded-lg bg-white text-gray-900 placeholder-gray-400 transition
                    focus:outline-none focus:ring-2 focus:ring-gray-900/10
                    ${errors.weight ? "border-red-400" : "border-gray-300 focus:border-gray-400"}`}
                />
                {errors.weight && <p className="mt-1 text-xs text-red-600">{errors.weight}</p>}
              </div>
            </div>

            <div className="md:col-span-2 flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-gray-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-gray-800 transition disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Expédition"}
              </button>

              <button
                type="button"
                onClick={clearForm}
                className="px-5 py-3 rounded-lg font-semibold border border-gray-300 hover:bg-gray-50 transition"
              >
                Clear
              </button>
            </div>
          </form>

          {/* REAL LIST */}
          <div className="mt-10">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Expeditions</h2>
                <p className="text-sm text-gray-600">Real data from server.</p>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="text-left p-3">ID</th>
                    <th className="text-left p-3">Client</th>
                    <th className="text-left p-3">Destination</th>
                    <th className="text-left p-3">Driver</th>
                    <th className="text-left p-3">Service</th>
                    <th className="text-left p-3">Weight</th>
                    <th className="text-left p-3">Amount</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {expeditions.map((ex) => (
                    <tr key={ex.id} className="bg-white hover:bg-gray-50 transition">
                      <td className="p-3 font-medium text-gray-900">{ex.id}</td>
                      <td className="p-3 text-gray-800">{ex.client?.name ?? `#${ex.client?.id ?? "-"}`}</td>
                      <td className="p-3 text-gray-700">{ex.destination?.city ?? "-"}</td>
                      <td className="p-3 text-gray-700">{ex.Driver?.fullName ?? "-"}</td>
                      <td className="p-3 text-gray-700">{ex.typeService}</td>
                      <td className="p-3 text-gray-700">{ex.weight} kg</td>
                      <td className="p-3 text-gray-700">{ex.amountHT}</td>

                      <td className="p-3">
                        {editingId === ex.id ? (
                          <select
                            value={draftStatus}
                            onChange={(e) => setDraftStatus(e.target.value as Status)}
                            className="w-full border border-gray-300 px-2 py-2 rounded-md bg-white text-gray-900 text-xs
                                       focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(ex.status)}`}>
                            {ex.status}
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        {editingId === ex.id ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={saveStatus}
                              className="px-3 py-1 text-xs rounded-md bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1 text-xs rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(ex)}
                              className="px-3 py-1 text-xs rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200 transition"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteExpedition(ex.id)}
                              className="px-3 py-1 text-xs rounded-md bg-rose-100 text-rose-700 hover:bg-rose-200 transition"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                  {expeditions.length === 0 && (
                    <tr>
                      <td className="p-3 text-gray-500" colSpan={9}>
                        No expeditions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Status update uses your PATCH endpoints. Delete needs the DELETE route added on server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
