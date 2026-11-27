// =============================================================================
// ActiveAvatarBadge
// Shows the user’s currently active avatar (image + name) using DiceBear.
// Refreshes on:
//  - component mount
//  - "active-avatar:changed" event
//  - tab visibility change
// =============================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchActiveAvatar,
  type ActiveAvatarResponse,
  type ServerAvatar,
} from "../lib/avatarService";
import {
  renderRecordToSVG,
  type AvatarRecord as DicebearAvatarRecord,
} from "../lib/dicebearAdapter";

export default function ActiveAvatarBadge() {
  // ==========================================================================
  // STATE
  // ==========================================================================

  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<ServerAvatar | null>(null);

  // ==========================================================================
  // DATA LOADING
  // ==========================================================================

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const res: ActiveAvatarResponse = await fetchActiveAvatar();
      setRecord(res.avatar ?? null);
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
    () =>
      record
        ? renderRecordToSVG(record as unknown as DicebearAvatarRecord)
        : null,
    [record]
  );

  const characterLabel = useMemo(() => {
    if (!record?.character) return null;
    return record.character.label || record.character.key || null;
  }, [record]);

  const genderLabel = useMemo(() => {
    const gRaw = (record?.gender ?? "MALE").toString().toUpperCase();
    if (gRaw === "FEMALE") return "Female";
    if (gRaw === "OTHER") return "Other";
    return "Male";
  }, [record]);

  // ==========================================================================
  // UI STATES
  // ==========================================================================

  if (loading) {
    return (
      <div
        className="flex items-center gap-3 text-gray-500 text-sm"
        aria-busy="true"
      >
        <div className="w-11 h-11 rounded-full border-2 border-gray-300 bg-gray-100 animate-pulse" />
        <div>
          <div className="font-semibold text-gray-700 text-xs">
            Loading avatar…
          </div>
          <div className="text-[10px] text-gray-400">
            Preparing your reader profile
          </div>
        </div>
      </div>
    );
  }

  if (!record || !svg) {
    return (
      <div
        className="flex items-center gap-3 text-gray-500 text-sm"
        aria-label="No active avatar"
      >
        <div className="w-11 h-11 rounded-full border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-[10px] text-gray-400">
          ?
        </div>
        <div>
          <div className="font-semibold text-gray-700 text-xs">
            No active avatar
          </div>
          <div className="text-[10px] text-gray-500">
            Open <span className="font-semibold">Avatar Studio</span> to choose
            one.
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-full bg.white border-2 border-gray-300 flex items-center justify-center overflow-hidden shadow-sm">
        <div
          className="w-11 h-11 scale-[1.05]"
          style={{ color: "inherit" }}
          dangerouslySetInnerHTML={{ __html: svg }}
          aria-hidden="true"
        />
      </div>

      <div>
        {/* Avatar name */}
        <div className="font-semibold text-gray-800 leading-tight text-xs">
          {record.avatarName || "Active Avatar"}
        </div>

        {/* Character + gender, e.g. "Doctor (Female)" */}
        <div className="text-[10px] text-gray-500 leading-tight">
          {characterLabel ? (
            <>
              {characterLabel} ({genderLabel})
            </>
          ) : (
            <>Active Avatar ({genderLabel})</>
          )}
        </div>
      </div>
    </div>
  );
}
