export const metadata = {
  title: "Privacy Policy | WORLD SPEND",
  description: "Learn how WORLD SPEND collects, uses, stores, and protects personal information.",
};

const sections = [
  {
    title: "1. Information we collect",
    body: [
      "Account information: when you register, we may collect your username, email address, password (stored as a password hash rather than plain text), and the country you select. If you sign in with Google, Google shares information permitted by the authorization flow, such as your email address, verified-email status, and basic profile name.",
      "Purchase information: when you place an order, we process details such as the product or membership, order reference, amount, currency, country attribution, payment status, and payment-gateway transaction reference. Payment card, UPI, and other payment credentials are handled by the payment provider; WORLD SPEND does not intentionally store full card or bank credentials.",
      "Technical and security information: our services may process IP address and request metadata for rate limiting, fraud prevention, security, and approximate country detection. We may use trusted hosting or edge-provided country headers, or an IP geolocation provider such as IPinfo when configured. Country attribution is used for checkout context and aggregate statistics; it may be inaccurate, particularly when a VPN or proxy is used.",
      "Profile and usage information: information you add to your profile, profile visibility preferences, account settings, and activity associated with use of the platform may be processed to provide account, dashboard, leaderboard, and support features.",
    ],
  },
  {
    title: "2. How we use information",
    body: [
      "We use information to create and secure accounts, authenticate users, provide the platform and its digital products or memberships, process and verify orders, send transactional emails such as account verification messages, respond to requests, prevent abuse, maintain records, and calculate country and individual spending statistics.",
      "Transaction totals may be converted to a normalized USD value using an exchange-rate snapshot so that historical leaderboard values remain consistent. Refunded or disputed transactions may be excluded from eligible totals.",
    ],
  },
  {
    title: "3. Public profiles, activity and leaderboards",
    body: [
      "WORLD SPEND includes public country rankings, individual leaderboards, and activity features. Depending on the feature and your profile visibility settings, your username, country, spending totals, purchase or product information, and achievements may be displayed publicly.",
      "You can adjust the available profile visibility controls in your Customer Dashboard. Please do not include information in a public username or profile that you do not want others to see. Country-level aggregate statistics may remain visible even when individual profile details are hidden.",
    ],
  },
  {
    title: "4. Sign-in, cookies and third-party services",
    body: [
      "We use essential cookies to maintain your signed-in session and to protect the Google sign-in flow. These cookies support core account functionality. Your browser may allow you to block cookies, but doing so can prevent sign-in or other features from working.",
      "If you choose Continue with Google, Google processes your sign-in under its own privacy terms. We receive only the information made available through the authorization flow and use it to authenticate or create your WORLD SPEND account.",
      "Payments are handled through the payment gateway shown at checkout, which may include Razorpay or Cashfree. Those providers process payment information under their own privacy policies and terms. We may also use service providers for hosting, database storage, email delivery, geolocation, and currency-rate data, including providers such as Vercel, Render, MongoDB, Resend, and IPinfo where configured. These providers process information as needed to provide their services.",
    ],
  },
  {
    title: "5. Sharing of information",
    body: [
      "We do not publish your email address, password, authentication tokens, or private payment credentials in public leaderboards. We may share relevant information with service providers that help us operate the platform, with payment providers to complete and verify transactions, when required by law or valid legal process, or when reasonably necessary to protect users, the platform, and our legal rights.",
      "Public information is visible to other visitors as described in the public profiles and leaderboards section. We do not sell personal information for money.",
    ],
  },
  {
    title: "6. Data storage, security and retention",
    body: [
      "Account, order, and transaction records may be stored in our application database. We use reasonable technical and organizational measures intended to protect information, including password hashing, authenticated sessions, access controls, and server-side payment verification. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.",
      "We retain information for as long as reasonably necessary to provide the service, maintain account and transaction records, resolve disputes, meet legal or accounting obligations, and enforce our terms. Retention periods may vary depending on the type of information and applicable requirements.",
    ],
  },
  {
    title: "7. Your choices and requests",
    body: [
      "You may update available account details and profile visibility settings through your Customer Dashboard. You may stop using the service at any time. To request access, correction, or deletion of personal information, or to ask a privacy-related question, contact WORLD SPEND using the support contact published on our website. We may need to verify your identity before acting on a request, and some records may need to be retained where required by law or for legitimate transaction, security, or dispute purposes.",
    ],
  },
  {
    title: "8. Children",
    body: [
      "WORLD SPEND is not intended for children who are not legally able to use the service or make purchases in their jurisdiction. If you believe a child has provided personal information to us, contact us using the support contact published on our website so we can review the request.",
    ],
  },
  {
    title: "9. International processing",
    body: [
      "Because WORLD SPEND is designed for international use and relies on service providers that may operate in different countries, your information may be processed or stored outside the country where you live. Where required, we take steps intended to ensure that such processing is handled in accordance with applicable data-protection requirements.",
    ],
  },
  {
    title: "10. Changes to this policy",
    body: [
      "We may update this Privacy Policy as the platform, its features, or applicable requirements change. The updated version will be posted on this page with a revised effective date. Continued use of WORLD SPEND after an update means that you acknowledge the revised policy, to the extent permitted by applicable law.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <header className="space-y-3">
        <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8]">
          GOVERNANCE & LEGAL
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
          PRIVACY POLICY
        </h1>
        <p className="text-sm text-[#94A3B8]">Effective date: December 14, 2026</p>
        <p className="text-base text-[#CBD5E1] leading-relaxed">
          This Privacy Policy explains how WORLD SPEND collects, uses, stores, and shares
          information when you visit our website, create an account, sign in, or make a purchase.
        </p>
      </header>

      <div className="space-y-8 text-sm text-[#94A3B8] leading-7">
        {sections.map((section) => (
          <section key={section.title} className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>

      <div className="border-t border-[#1E293B] pt-6 text-xs text-[#64748B] leading-relaxed">
        This page is a general description of WORLD SPEND&apos;s privacy practices and is not
        legal advice. Please contact us through the support contact published on the website for
        privacy questions or requests.
      </div>
    </div>
  );
}
