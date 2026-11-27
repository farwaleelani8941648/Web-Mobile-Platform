// =============================================================================
// Navbar
// Main navigation bar with links + active avatar shortcut.
// =============================================================================

import { NavLink, useNavigate } from "react-router-dom";
import AvatarBadge from "./AvatarBadge";

export default function Navbar() {
  const navigate = useNavigate();

  // Styling presets for active/inactive links
  const base = "px-3 py-2 rounded-lg font-medium transition-colors";
  const active = "bg-gray-700 text-white";
  const inactive = "text-gray-200 hover:bg-gray-700/60";

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <nav
      className="flex items-center justify-between px-6 py-4 bg-gray-800 text-white shadow-md"
      role="navigation"
      aria-label="Main"
    >
      {/* App Logo / Title */}
      <button
        onClick={() => navigate("/")}
        className="font-bold text-lg tracking-wide hover:text-gray-300 transition-colors"
        aria-label="Go to homepage"
      >
        Cipe Studio
      </button>

      {/* Navigation Links */}
      <div className="flex items-center gap-5">
        <NavLink
          to="/player"
          end
          className={({ isActive }) =>
            `${base} ${isActive ? active : inactive}`
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/player/avatar"
          className={({ isActive }) =>
            `${base} ${isActive ? active : inactive}`
          }
        >
          My Avatars
        </NavLink>

        <NavLink
          to="/player/search"
          className={({ isActive }) =>
            `${base} ${isActive ? active : inactive}`
          }
        >
          Explore Books
        </NavLink>

        {/* Active Avatar Badge */}
        <div
          className="cursor-pointer"
          onClick={() => navigate("/player/avatar")}
          title="View your active avatar"
        >
          <AvatarBadge size={40} />
        </div>
      </div>
    </nav>
  );
}
