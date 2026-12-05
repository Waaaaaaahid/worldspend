export default function RefundPolicyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
      <h1 className="font-display text-4xl font-bold">REFUND & REVERSAL POLICY</h1>
      <div className="space-y-4 text-sm text-[#94A3B8] leading-relaxed">
        <p>
          Eligible refund requests for digital products and memberships are processed through the
          original payment gateway (Razorpay or Cashfree) in accordance with applicable
          commercial terms.
        </p>
        <p>
          Upon refund or chargeback confirmation via payment gateway webhook, the corresponding
          transaction is automatically marked ineligible and its normalized USD value is deducted
          from the participant&apos;s and country&apos;s leaderboard totals.
        </p>
      </div>
    </div>
  );
}
