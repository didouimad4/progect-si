"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Invoice = {
  id: number;
  status: string;
  totalTTC: number;
};

export default function PayPage() {
  const sp = useSearchParams();
  const invoiceIdParam = sp.get("invoiceId");

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const load = async () => {
      setErr("");
      setOk(false);
      setInvoice(null);

      const id = Number(invoiceIdParam);
      if (!invoiceIdParam || isNaN(id)) {
        setErr("Missing invoiceId");
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API}/api/invoices/${id}`);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          setErr(data.message || "Invoice not found");
          return;
        }

        setInvoice({ id: data.id, status: data.status, totalTTC: data.totalTTC });
      } catch {
        setErr("Server error");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [invoiceIdParam]);

  const pay = async () => {
    if (!invoice) return;
    setErr("");
    setOk(false);
    setPaying(true);

    try {
      const res = await fetch(`${API}/api/invoices/${invoice.id}/pay`, {
        method: "PATCH",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErr(data.message || "Payment failed");
        return;
      }

      setOk(true);
      setInvoice((prev) => (prev ? { ...prev, status: data.status } : prev));
    } catch {
      setErr("Server error");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-md mx-auto bg-white p-6 rounded-xl border">
        <h1 className="text-xl font-bold text-black mb-4">Pay</h1>

        {loading && <div className="text-black">loading...</div>}
        {err && <div className="text-black">{err}</div>}

        {invoice && (
          <>
            <div className="text-black mb-4">
              Amount: <span className="font-semibold">{invoice.totalTTC}</span>
            </div>

            <button
              onClick={pay}
              disabled={paying || invoice.status === "PAID"}
              className="w-full bg-emerald-600 text-white py-3 rounded disabled:opacity-60"
            >
              {invoice.status === "PAID" ? "Paid" : paying ? "..." : "Pay"}
            </button>

            {ok && <div className="mt-3 text-black">Payment successful</div>}
          </>
        )}
      </div>
    </div>
  );
}
