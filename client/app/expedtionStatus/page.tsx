"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ShipmentStatus =
  | "CREATED"
  | "SORTING_CENTER"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED";

type Shipment = {
  shipmentId: string;
  clientId?: string;
  status: ShipmentStatus;
  message: string;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SupportPage() {
  const router = useRouter();

  const [tab, setTab] = useState<"status" | "claim">("status");
  const [payMsg, setPayMsg] = useState("");
  const [payLoading, setPayLoading] = useState(false);

  const [clientId, setClientId] = useState("");
  const [shipmentId, setShipmentId] = useState("");
  const [result, setResult] = useState<Shipment | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotFound(false);
    setPayMsg("");
    setResult(null);
    setStatusError("");

    const idNum = Number(shipmentId);
    if (!shipmentId || Number.isNaN(idNum)) {
      setStatusError("Expédition ID must be a number.");
      return;
    }

    setStatusLoading(true);
    try {
      const res = await fetch(`${API}/api/expeditions/${idNum}/status`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 404) setNotFound(true);
        else setStatusError(data.message || "Failed to fetch status.");
        return;
      }

      const status = data.status as ShipmentStatus;

      const messageByStatus: Record<ShipmentStatus, string> = {
        CREATED: "Expédition créée. Elle n’est pas encore livrée.",
        SORTING_CENTER: "Colis au centre de tri.",
        OUT_FOR_DELIVERY: "En cours de livraison.",
        DELIVERED: "Expédition livrée avec succès ✅",
        FAILED: "Échec de livraison ❌ (client absent / adresse incorrecte).",
      };

      setResult({
        shipmentId: String(data.id),
        clientId: clientId.trim() || undefined,
        status,
        message: messageByStatus[status] || "—",
      });
    } catch {
      setStatusError("Server unreachable.");
    } finally {
      setStatusLoading(false);
    }
  };

  const statusBadge = (status: ShipmentStatus) => {
    if (status === "DELIVERED")
      return (
        <span className="rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-semibold">
          DELIVERED
        </span>
      );
    if (status === "FAILED")
      return (
        <span className="rounded-full bg-rose-100 text-rose-700 px-3 py-1 text-xs font-semibold">
          FAILED
        </span>
      );
    if (status === "OUT_FOR_DELIVERY")
      return (
        <span className="rounded-full bg-amber-100 text-amber-700 px-3 py-1 text-xs font-semibold">
          OUT_FOR_DELIVERY
        </span>
      );
    if (status === "SORTING_CENTER")
      return (
        <span className="rounded-full bg-sky-100 text-sky-700 px-3 py-1 text-xs font-semibold">
          SORTING_CENTER
        </span>
      );
    return (
      <span className="rounded-full bg-gray-100 text-gray-700 px-3 py-1 text-xs font-semibold">
        CREATED
      </span>
    );
  };

  const handlePay = async () => {
    setPayMsg("");
    setPayLoading(true);

    try {
      if (!result) {
        setPayMsg("No expedition selected");
        return;
      }

      const expNum = Number(result.shipmentId);
      const clientNum = Number(result.clientId);

      if (Number.isNaN(expNum)) {
        setPayMsg("Invalid expedition id");
        return;
      }

      if (!result.clientId || Number.isNaN(clientNum)) {
        setPayMsg("Client ID is required (must be a number)");
        return;
      }

      const res = await fetch(`${API}/api/invoices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: clientNum,
          expeditionid: expNum,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setPayMsg(data.message || "Cannot create invoice");
        return;
      }

      router.push(`/pay?invoiceId=${data.id}`);
    } catch {
      setPayMsg("Server error");
    } finally {
      setPayLoading(false);
    }
  };

  const [claimClientId, setClaimClientId] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState("");

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(false);
    setClaimError("");

    setClaimLoading(true);
    try {
      const res = await fetch(`${API}/api/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: Number(claimClientId),
          subject: comment,
          date: new Date().toISOString(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setClaimError(data.message || "Claim submit failed.");
        return;
      }

      setSubmitted(true);
      setClaimClientId("");
      setComment("");
    } catch {
      setClaimError("Server unreachable.");
    } finally {
      setClaimLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-black mb-1">Support</h1>
        <p className="text-sm text-black mb-6">Check shipment status or submit a claim.</p>

        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <div className="flex gap-2 mb-8">
            <button
              onClick={() => setTab("status")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                tab === "status" ? "bg-black text-white" : "bg-white text-black"
              }`}
            >
              Status
            </button>

            <button
              onClick={() => setTab("claim")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                tab === "claim" ? "bg-black text-white" : "bg-white text-black"
              }`}
            >
              Claim
            </button>
          </div>

          {tab === "status" && (
            <>
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="Client ID (number)"
                  className="border p-3 rounded-lg bg-white text-black placeholder-gray-400"
                />

                <input
                  value={shipmentId}
                  onChange={(e) => setShipmentId(e.target.value)}
                  placeholder="Expédition ID (number)"
                  className="border p-3 rounded-lg bg-white text-black placeholder-gray-400"
                  required
                />

                <div className="md:col-span-2 flex gap-3">
                  <button
                    disabled={statusLoading}
                    className="bg-black text-white px-5 py-3 rounded-lg disabled:opacity-60"
                  >
                    {statusLoading ? "..." : "Search"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClientId("");
                      setShipmentId("");
                      setResult(null);
                      setNotFound(false);
                      setPayMsg("");
                      setStatusError("");
                    }}
                    className="border border-black text-black px-5 py-3 rounded-lg"
                  >
                    Clear
                  </button>
                </div>
              </form>

              <div className="mt-8">
                {statusError && (
                  <div className="border p-4 rounded-lg text-black">{statusError}</div>
                )}

                {notFound && (
                  <div className="border p-4 rounded-lg text-black">No shipment found.</div>
                )}

                {result && (
                  <div className="bg-gray-50 border rounded-xl p-5">
                    <div className="flex justify-between mb-3 gap-3 flex-wrap">
                      <div>
                        <div className="text-sm text-black">Client</div>
                        <div className="font-semibold text-black">{result.clientId || "-"}</div>
                      </div>

                      <div>
                        <div className="text-sm text-black">Shipment</div>
                        <div className="font-semibold text-black">{result.shipmentId}</div>
                      </div>

                      {statusBadge(result.status)}
                    </div>

                    <p className="text-sm text-black">{result.message}</p>

                    {result.status === "DELIVERED" && (
                      <div className="mt-5">
                        <button
                          onClick={handlePay}
                          disabled={payLoading}
                          className="bg-emerald-600 text-white px-5 py-3 rounded-lg disabled:opacity-60"
                        >
                          {payLoading ? "..." : "Pay"}
                        </button>

                        {payMsg && (
                          <div className="mt-3 border p-3 rounded-lg text-sm text-black">
                            {payMsg}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "claim" && (
            <>
              <form onSubmit={handleClaimSubmit} className="space-y-5">
                <input
                  value={claimClientId}
                  onChange={(e) => setClaimClientId(e.target.value)}
                  placeholder="Client ID (number)"
                  className="w-full border p-3 rounded-lg bg-white text-black placeholder-gray-400"
                  required
                />

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Your claim..."
                  rows={4}
                  className="w-full border p-3 rounded-lg bg-white text-black placeholder-gray-400"
                  required
                />

                <button
                  disabled={claimLoading}
                  className="w-full bg-black text-white py-3 rounded-lg disabled:opacity-60"
                >
                  {claimLoading ? "..." : "Submit Claim"}
                </button>
              </form>

              {claimError && <div className="mt-5 border p-4 rounded-lg text-black">{claimError}</div>}

              {submitted && <div className="mt-5 border p-4 rounded-lg text-black">Claim submitted</div>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
