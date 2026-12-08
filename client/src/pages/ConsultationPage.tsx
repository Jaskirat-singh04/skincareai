import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

declare global {
  interface Window {
    JitsiMeetExternalAPI: new (domain: string, options: Record<string, unknown>) => unknown;
  }
}

const JITSI_DOMAIN = "meet.jit.si";
const SCRIPT_SRC = `https://${JITSI_DOMAIN}/external_api.js`;

function loadJitsiScript(): Promise<void> {
  if (window.JitsiMeetExternalAPI) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Jitsi Meet"));
    document.body.appendChild(script);
  });
}

export default function ConsultationPage() {
  const { roomName } = useParams<{ roomName: string }>();
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ dispose: () => void } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let disposed = false;

    loadJitsiScript()
      .then(() => {
        if (disposed || !containerRef.current || !roomName) return;
        const api = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
          roomName: `DermaCareMVP-${roomName}`,
          parentNode: containerRef.current,
          width: "100%",
          height: "100%",
          configOverwrite: { prejoinPageEnabled: false, disableDeepLinking: true },
          interfaceConfigOverwrite: { SHOW_JITSI_WATERMARK: false },
        }) as { dispose: () => void };
        apiRef.current = api;
        setLoading(false);
      })
      .catch((err) => setError(err.message));

    return () => {
      disposed = true;
      apiRef.current?.dispose();
    };
  }, [roomName]);

  return (
    <div className="flex h-dvh flex-col bg-black">
      <div className="flex items-center gap-2 bg-gray-900 px-4 py-3">
        <button onClick={() => navigate("/appointments")} className="text-white">
          <ArrowLeft size={18} />
        </button>
        <span className="text-sm font-medium text-white">Video Consultation</span>
      </div>

      {loading && !error && (
        <p className="flex-1 flex items-center justify-center text-sm text-gray-400">
          Connecting to video room…
        </p>
      )}
      {error && (
        <p className="flex-1 flex items-center justify-center p-6 text-center text-sm text-rose-400">
          {error}
        </p>
      )}
      <div ref={containerRef} className="flex-1" />
    </div>
  );
}
