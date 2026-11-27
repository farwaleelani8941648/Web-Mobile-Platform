// =============================================================================
// AvatarBadge
// Small circular badge showing the active avatar (navbar, headers, etc.).
// Uses the same DiceBear rendering pipeline as all other avatar UI.
// Includes auto-refresh on avatar changes and tab visibility.
// =============================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchActiveAvatar,
  type ActiveAvatarResponse,
} from "../lib/avatarService";
import {
  renderRecordToSVG,
  type AvatarRecord as DicebearAvatarRecord,
} from "../lib/dicebearAdapter";

export default function AvatarBadge({ size = 40 }: { size?: number }) {
  // ==========================================================================
  // STATE
  // ==========================================================================

  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<DicebearAvatarRecord | null>(null);

  // ==========================================================================
  // DATA LOADING
  // ==========================================================================

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const res: ActiveAvatarResponse = await fetchActiveAvatar();
      setRecord((res.avatar as unknown as DicebearAvatarRecord) ?? null);
    } catch (err) {
      console.error("Failed to load active avatar:", err);
      setRecord(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================================================
  // EFFECTS (AUTO-REFRESH)
  // ==========================================================================

  useEffect(() => {
    let mounted = true;

    const safeRefresh = () => {
      if (mounted) refresh();
    };

    const onChanged = () => safeRefresh();
    const onVisible = () => {
      if (mounted && document.visibilityState === "visible") {
        safeRefresh();
      }
    };

    safeRefresh();

    window.addEventListener("active-avatar:changed", onChanged as EventListener);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      mounted = false;
      window.removeEventListener(
        "active-avatar:changed",
        onChanged as EventListener
      );
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  // ==========================================================================
  // DERIVED
  // ==========================================================================

  const svg = useMemo(
    () => (record ? renderRecordToSVG(record) : null),
    [record]
  );

  // ==========================================================================
  // UI STATES
  // ==========================================================================

  if (loading) {
    return (
      <div
        className="rounded-full border border-gray-300 bg-gray-100 animate-pulse"
        style={{ width: size, height: size }}
        aria-busy="true"
      />
    );
  }

  if (!svg) {
    return (
      <div
        className="rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center text-[10px] text-gray-400"
        style={{ width: size, height: size }}
        title="No active avatar"
        aria-label="No active avatar"
      >
        ?
      </div>
    );
  }

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <div
      className="rounded-full overflow-hidden border-2 border-gray-300 bg-white shadow-sm flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-label="Active avatar"
    >
      <div
        className="w-full h-full"
        style={{ color: "inherit" }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
