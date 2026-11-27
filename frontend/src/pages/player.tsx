// =============================================================================
// Player Layout Page - Character Pick & Creation
// - Acts as the Character Selection Dashboard
// - Redirects /player → /player/avatar
// - Shows character pick/create interface
// - Renders nested player routes via <Outlet />
// =============================================================================

import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

import ActiveAvatarBadge from "../components/ActiveAvatarBadge";
import { useAuth } from "../hooks/useAuth";

export default function Player() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // ---------------------------------------------------------------------------
  // Redirect base /player route to default section
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (location.pathname === "/player" || location.pathname === "/player/") {
      navigate("/player/avatar", { replace: true });
    }
  }, [location.pathname, navigate]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      {/* =======================================================================
          HEADER (top bar)
         ======================================================================= */}
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 z-10 shadow-md">
        <div className="flex items-center gap-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-full px-4 py-1 shadow-sm bg-opacity-90">
              <ActiveAvatarBadge />
            </div>
          </div>
        </div>
        
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          Back to Dashboard
        </button>
      </div>

      {/* =======================================================================
          MAIN CONTENT
         ======================================================================= */}
      <div className="flex-1 w-full overflow-auto">
        <div className="w-full px-6 py-8">
          {location.pathname === "/player" || location.pathname === "/player/" || location.pathname === "/player/avatar" ? (
            <div className="w-full">
              <div className="mb-8 text-center">
                <h2 className="text-4xl font-bold text-[#2e4063] mb-2">
                  {user?.name
                    ? `Welcome, ${user.name}!`
                    : user?.email
                    ? `Welcome, ${user.email.split("@")[0]}!`
                    : "Welcome to Cipe Studio!"}
                </h2>
                <p className="text-[#4b6383] font-medium">Pick or create your character</p>
              </div>

              {/* Nested route content */}
              <Outlet />
            </div>
          ) : (
            <div className="w-full max-w-5xl mx-auto">
              <div className="bg-white rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-10 md:p-12 border border-[#8aa1bf]/30">
                <h2 className="text-4xl font-bold text-[#2e4063] mb-2">
                  {user?.name
                    ? `Welcome, ${user.name}!`
                    : user?.email
                    ? `Welcome, ${user.email.split("@")[0]}!`
                    : "Welcome to Cipe Studio!"}
                </h2>
                <p className="text-[#4b6383] font-medium mb-8">Pick or create your character</p>

                {/* Character Pick/Create Card */}
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => navigate("/player/avatar")}
                    className="w-full bg-gradient-to-br from-[#aec4e3] to-[#8aa1bf] rounded-2xl p-8 shadow-lg shadow-[#2e4063]/10 hover:shadow-xl hover:shadow-[#2e4063]/20 hover:-translate-y-1 transition-all duration-300 text-left group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-[#2e4063] text-white flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                        🎭
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-[#2e4063] mb-2">Character Pick & Creation</h3>
                        <p className="text-[#2e4063]/70 font-medium">Pick an existing character or create a new one to start your adventure</p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Nested route content */}
                <div className="mt-8">
                  <Outlet />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
