import React, { useState } from "react";

const UMAMI_WEBSITE_ID = "b5bb6467-1f80-491f-b3c2-2f419535cdb5";
const UMAMI_WEBSITE_URL = `https://stats.mercilille.com/websites/${UMAMI_WEBSITE_ID}`;
const UMAMI_RESET_URL = `https://stats.mercilille.com/settings/websites/${UMAMI_WEBSITE_ID}`;
const UMAMI_SHARE_URL = "https://stats.mercilille.com/share/8QdrtyNwHbw4GE1l";

const StatsManagement: React.FC = () => {
  const [ignoreSelf, setIgnoreSelf] = useState<boolean>(() => {
    try {
      return localStorage.getItem("umami.disabled") === "1";
    } catch {
      return false;
    }
  });

  const toggleIgnoreSelf = () => {
    const next = !ignoreSelf;
    try {
      if (next) {
        localStorage.setItem("umami.disabled", "1");
      } else {
        localStorage.removeItem("umami.disabled");
      }
      setIgnoreSelf(next);
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Statistiques</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleIgnoreSelf}
            title="Bloque tes futures visites depuis ce navigateur uniquement (n'efface pas les visites déjà enregistrées)"
            className={`px-4 py-2 text-sm font-medium rounded border transition-colors ${
              ignoreSelf
                ? "bg-green-900/40 hover:bg-green-900/60 text-green-200 border-green-700"
                : "bg-gray-800 hover:bg-gray-700 text-white border-gray-700"
            }`}
          >
            {ignoreSelf ? "Ce navigateur : ignoré" : "Ignorer ce navigateur"}
          </button>
          <a
            href={UMAMI_RESET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-red-950/60 hover:bg-red-900/70 text-red-200 text-sm font-medium rounded border border-red-800/80 transition-colors"
          >
            Réinitialiser (Umami) ↗
          </a>
          <a
            href={UMAMI_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded border border-gray-700 transition-colors"
          >
            Ouvrir Umami ↗
          </a>
        </div>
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
