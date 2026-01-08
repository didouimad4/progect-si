"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
    };

    syncAuth();
    window.addEventListener("auth-change", syncAuth);
    return () => window.removeEventListener("auth-change", syncAuth);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    window.dispatchEvent(new Event("auth-change"));
    router.push("/login");
  };

  return (
    <header className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-black">
          Transport App
        </Link>

        <nav className="flex items-center space-x-6">
          <Link href="/CreateClient" className="text-black font-medium">
            Create Client
          </Link>

          <Link href="/expedtionStatus" className="text-black font-medium">
            Expédition Status
          </Link>

          {isLoggedIn && (
            <>
              <Link href="/expedtion" className="text-black font-medium">
                Expédition
              </Link>

              <Link href="/claim" className="text-black font-medium">
                Claim
              </Link>
            </>
          )}

          {!isLoggedIn ? (
            <Link
              href="/login"
              className="px-4 py-2 bg-black text-white rounded-lg font-medium"
            >
              Login
            </Link>
          ) : (
            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-black text-black rounded-lg font-medium"
            >
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
