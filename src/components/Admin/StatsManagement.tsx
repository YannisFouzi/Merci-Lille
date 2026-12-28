import React from "react";

const UMAMI_WEBSITE_URL = "https://stats.mercilille.com/websites/b5bb6467-1f80-491f-b3c2-2f419535cdb5";
const UMAMI_SHARE_URL = "https://stats.mercilille.com/share/8QdrtyNwHbw4GE1l";

const StatsManagement: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Statistiques</h2>
        <a
          href={UMAMI_WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded border border-gray-700 transition-colors"
        >
          Ouvrir Umami ↗
        </a>
      </div>

      <iframe
        src={UMAMI_SHARE_URL}
        title="Statistiques Merci Lille"
        className="w-full h-[calc(100vh-11rem)] min-h-[700px] rounded-lg border border-gray-800 bg-[#0f0f0f]"
        loading="lazy"
      />
    </div>
  );
};

export default StatsManagement;
