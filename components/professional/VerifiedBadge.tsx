"use client";

import { useId, useState } from "react";
import { CheckCircle2 } from "lucide-react";

/**
 * Public trust wording for approved EVOLUSA profiles. The directory and
 * public profile only return approved professionals, so this badge is shown
 * for every listed profile (including Laura and Marie). It means the profile
 * passed EVOLUSA review; it does not claim identity, license or credential
 * verification. Regulated credentials are checked through their own official
 * records where applicable and are never implied by this badge.
 */
export default function VerifiedBadge({ verified: _verified }: { verified: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  return (
    <span className="inline-block align-middle">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-white/25 bg-white/5 px-3 py-1 text-xs font-semibold text-white/90 transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue-on-dark)]"
      >
        <CheckCircle2 aria-hidden size={14} className="shrink-0 text-[var(--brand-blue-on-dark)]" />
        Perfil aprobado
      </button>
      <p id={panelId} hidden={!expanded} className="mt-2 max-w-[min(22rem,80vw)] text-xs leading-5 text-white/70">
        EVOLUSA revisó y aprobó este perfil para aparecer en la plataforma. Esto no valida identidad, licencias, certificaciones, experiencia ni resultados, y no sustituye asesoría profesional.
      </p>
    </span>
  );
}
