"use client";

import { useEffect, useState } from "react";

type Claim = {
  id: number;
  subject: string;
  client: { id: number; email?: string };
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ClaimPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/complaints`);
      const data = await res.json().catch(() => []);
      if (!res.ok) {
        setErr(data?.message || "Failed to load claims");
        return;
      }
      setClaims(Array.isArray(data) ? data : []);
    } catch {
      setErr("Server error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const del = async (id: number) => {
    if (!confirm("Delete this claim?")) return;

    try {
      const res = await fetch(`${API}/api/complaints/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.message || "Delete failed");
        return;
      }
      setClaims((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert("Server error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl border">
        <h1 className="text-2xl font-bold text-black mb-4">Claims</h1>

        <div className="mb-4 flex gap-3 items-center">
          <button
            onClick={load}
            className="border px-4 py-2 rounded text-black"
          >
            Refresh
          </button>

          {loading && <span className="text-sm text-black">loading...</span>}
          {err && <span className="text-sm text-black">{err}</span>}
        </div>

        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-3 text-black">ID</th>
                <th className="text-left p-3 text-black">Client</th>
                <th className="text-left p-3 text-black">Email</th>
                <th className="text-left p-3 text-black">Subject</th>
                <th className="text-left p-3 text-black">Action</th>
              </tr>
            </thead>

            <tbody>
              {claims.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3 text-black font-medium">{c.id}</td>
                  <td className="p-3 text-black">{c.client?.id ?? "-"}</td>
                  <td className="p-3 text-black">{c.client?.email ?? "-"}</td>
                  <td className="p-3 text-black">{c.subject}</td>
                  <td className="p-3">
                    <button
                      onClick={() => del(c.id)}
                      className="px-3 py-1 text-xs rounded border text-black"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && claims.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-black">
                    No claims found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
