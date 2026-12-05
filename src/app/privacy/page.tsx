export default function PrivacyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
      <h1 className="font-display text-4xl font-bold">PRIVACY & IP POLICY</h1>
      <div className="space-y-4 text-sm text-[#94A3B8] leading-relaxed">
        <p>
          WORLD SPEND is designed to protect participant privacy while maintaining transparent
          aggregate spending statistics.
        </p>
        <p>
          <strong className="text-[#F8FAFC]">IP Geolocation Disclosure:</strong> During checkout,
          we detect your approximate ISO country code using edge headers or IP geolocation
          providers (such as IPinfo) solely to pre-fill country attribution and detect proxy/VPN
          uncertainty. Raw IP addresses are never exposed publicly or retained unnecessarily.
        </p>
        <p>
          <strong className="text-[#F8FAFC]">Public Activity & Profiles:</strong> Public feeds
          display only your chosen username, country, and product category/name. Email addresses,
          billing details, and payment identifiers are never exposed publicly. You may adjust your
          profile visibility settings at any time in your Customer Dashboard.
        </p>
      </div>
    </div>
  );
}
