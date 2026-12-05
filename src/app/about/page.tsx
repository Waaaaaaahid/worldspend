export default function AboutPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
          PLATFORM ARCHITECTURE
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight">ABOUT WORLD SPEND</h1>
      </div>

      <div className="space-y-6 text-sm text-[#94A3B8] leading-relaxed">
        <p className="text-[#F8FAFC] text-base">
          WORLD SPEND is an international digital commerce and global spending index platform.
          Every purchase on the platform corresponds to a genuine digital product, membership, or
          research experience—and every ranking is computed strictly from server-verified
          transactions.
        </p>

        <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            Verification & Normalization Policy
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-[#F8FAFC]">Server-Side Verification:</strong> No client-side
              callback can mark a purchase as successful. All transactions require cryptographic
              gateway signature verification or verified webhook settlement.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Currency Normalization:</strong> Purchases in
              supported local currencies are converted to USD at the time of order using a
              snapshot exchange rate, preserving historical integrity.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">Refund & Chargeback Reversal:</strong> Any
              refunded or disputed transaction is immediately marked ineligible and deducted from
              both individual and country totals.
            </li>
            <li>
              <strong className="text-[#F8FAFC]">UTC Time Boundaries:</strong> Daily, weekly,
              monthly, and 24h/7d/30d/90d rankings are calculated consistently in UTC.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
