import Link from "next/link";
import { XCircle } from "lucide-react";

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full p-8 rounded border border-[#1E293B] bg-[#0D1322] text-center space-y-4">
        <XCircle className="w-8 h-8 text-[#EF4444] mx-auto" />
        <h1 className="font-display text-2xl font-bold">Checkout Cancelled</h1>
        <p className="text-xs text-[#94A3B8]">
          Your payment was not completed and no charges were recorded.
        </p>
        <Link
          href="/products"
          className="inline-block px-5 py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded"
        >
          Return to Products
        </Link>
      </div>
    </div>
  );
}
