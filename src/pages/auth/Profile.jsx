import React, { useState, useRef, useEffect } from "react";
import {
  CheckCircle2,
  User,
  Settings,
  LogOut,
  ChevronUp,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { MdOutlineVerifiedUser } from "react-icons/md";
import { AUTH_BASE_URL } from "@/lib/utils";
import { notify } from "@/components/Notify";
import api from "@/services/api";

const Profile = ({ isSidebarOpen, isMobileOpen }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      setIsOpen(false);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
      notify({
        type: "error",
        message: typeof err === "string" ? err : "Logout failed. Please try again.",
      });
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      const response = await api.post("auth/logout-all");
      if (response?.data && response.data.success === false) {
        throw new Error(response.data.message || "Failed to logout all devices.");
      }
      setIsOpen(false);
      notify({
        type: "success",
        message: response?.data?.message || "Logged out from all devices successfully.",
      });
      // navigate("/login");
    } catch (err) {
      console.error("Logout all devices failed:", err);
      notify({
        type: "error",
        message:
          err?.response?.data?.message ||
          err?.response?.data?.error?.message ||
          err?.message ||
          (typeof err === "string" ? err : "Failed to logout all devices. Please try again."),
      });
    }
  };

  const apiOrigin = (AUTH_BASE_URL()+'/api/v1' || "").replace(
    /\/api\/v\d+\/?$/,
    "",
  );

  let profilePath = user?.profile;
  if (typeof profilePath !== "string" || profilePath.trim() === "") {
    profilePath = null;
  }

  const userAvatar =
    (profilePath &&
      (/^https?:\/\//.test(profilePath)
        ? profilePath
        : `${apiOrigin}${profilePath}`)) ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user?.name || "User",
    )}&background=67e400&color=fff&bold=true`;

  const isExpanded = isSidebarOpen || isMobileOpen;

  return (
    <div ref={dropdownRef} className="relative border-t border-border">
      {isOpen && (
        <div
          className={`
            absolute bottom-[calc(100%)] z-[70]
            overflow-hidden rounded
            border border-border
            bg-card
            shadow-[0_15px_40px_rgba(0,0,0,0.12)]
            backdrop-blur-xl
            animate-in fade-in slide-in-from-bottom-2 duration-200

            ${isExpanded ? "left-0 right-0" : "left-full ml-3 w-[220px]"}
          `}
        >
          <div className="border-b border-border px-2 py-1">
            <div className="flex items-center gap-1">
              <div className="relative shrink-0">
                <img
                  src={userAvatar}
                  alt="User Avatar"
                  className="
                    h-8 w-8 rounded-full
                    border-2 border-primary
                    object-cover
                  "
                />

                <span
                  className="
                    absolute bottom-0 right-0
                    h-2.5 w-2.5
                    rounded-2xl
                    border-2 border-card
                    bg-emerald-500
                  "
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <h6
                    style={{ fontSize: "11px" }}
                    className="truncate text-sm font-semibold text-card-foreground"
                  >
                    {user?.name || "User"}
                  </h6>
                </div>

                <p
                  style={{ fontSize: "10px" }}
                  className="mt-0.5 truncate text-[11px] text-muted-foreground"
                >
                  {user?.email || "No email provided"}
                </p>
              </div>
            </div>
          </div>

          <div className="p-1">
            <NavLink
              to="/manage-account"
              onClick={() => setIsOpen(false)}
              className="
                group flex items-center gap-1
                rounded px-2 py-1
                text-sm text-muted-foreground
                transition-all duration-200
                hover:bg-primary/10
                hover:text-primary
              "
            >
              <span
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-secondary
                  text-muted-foreground
                  transition-colors
                  group-hover:bg-primary/10
                  group-hover:text-primary
                "
              >
                <User size={12} />
              </span>

              <span className="text-[13px]">Manage Account</span>
            </NavLink>

            <NavLink
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="
                group flex items-center gap-1
                rounded px-2 py-1
                text-sm text-muted-foreground
                transition-all duration-200
                hover:bg-primary-500/10
                hover:text-primary
              "
            >
              <span
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-secondary
                  text-muted-foreground
                  transition-colors
                  group-hover:bg-primary/10
                  group-hover:text-primary
                "
              >
                <Settings size={16} />
              </span>

              <span className="text-[13px]">Settings</span>
            </NavLink>

            <NavLink
              to="/session-management"
              onClick={() => setIsOpen(false)}
              className="
                group flex items-center gap-1
                rounded px-2 py-1
                text-sm text-muted-foreground
                transition-all duration-200
                hover:bg-primary/10
                hover:text-primary
              "
            >
              <span
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-secondary
                  text-muted-foreground
                  transition-colors
                  group-hover:bg-primary/10
                  group-hover:text-primary
                "
              >
                <ShieldCheck size={14} />
              </span>

              <span className="text-[13px]">Session Management</span>
            </NavLink>

            <button
              type="button"
              onClick={handleLogoutAllDevices}
              className="
                group flex w-full items-center gap-1
                rounded px-2 py-1
                text-sm text-red-500
                transition-all duration-200
                hover:bg-red-500/10
                hover:text-red-600
              "
            >
              <span
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-red-500/10
                  text-red-500
                  transition-colors
                  group-hover:bg-red-500/15
                "
              >
                <LogOut size={14} />
              </span>

              <span className="text-[13px]">Logout All Devices</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="
                group flex w-full items-center gap-1
                rounded px-2 py-1
                text-sm text-red-500
                transition-all duration-200
                hover:bg-red-500/10
                hover:text-red-600
              "
            >
              <span
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-red-500/10
                  text-red-500
                  transition-colors
                  group-hover:bg-red-500/15
                "
              >
                <LogOut size={14} />
              </span>

              <span className="text-[13px]">Logout</span>
            </button>
          </div>
          <div className="border-t border-border px-2 py-1">
            <div className="flex">
              <MdOutlineVerifiedUser className="ms-1 mt-0.5 text-[12px] text-green-600 me-1" />
              <span className="text-[10px]">Secured by</span>{" "}
              <b className="text-[10px] ms-0.5"> Endureva Innovations</b>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`
          group flex w-full items-center
          rounded-md
          border border-transparent
          bg-card
          p-1
          transition-all duration-200
          hover:border-border
          hover:bg-secondary/50
          hover:shadow-sm
          focus:outline-none
          focus:ring-2
          focus:ring-primary/10

          ${
            isExpanded
              ? "justify-start gap-1"
              : "mx-auto h-10 w-10 justify-center"
          }
        `}
      >
        <div className="relative shrink-0">
          <div
            className="
              rounded-full
              bg-primary
              p-[2px]
            "
          >
            <img
              src={userAvatar}
              alt="User Avatar"
              className="
                h-9 w-9
                rounded-full
                border-2 border-card
                object-cover
              "
            />
          </div>

          <span
            className="
              absolute bottom-0 right-0
              h-2.5 w-2.5
              rounded-full
              border-2 border-card
              bg-emerald-500
            "
          />
        </div>

        {isExpanded && (
          <>
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-1">
                <h6
                  style={{ fontSize: "11px" }}
                  className="truncate text-[13px] font-semibold text-card-foreground"
                >
                  {user?.name || "User"}
                </h6>
              </div>

              <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                {user?.email || "No email provided"}
              </p>
            </div>

            <div
              className="
                flex h-6 w-6 shrink-0
                items-center justify-center
                rounded
                bg-secondary
                text-muted-foreground
                transition-all duration-200
                group-hover:bg-primary/10
                group-hover:text-primary
              "
            >
              {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </div>
          </>
        )}
      </button>
    </div>
  );
};

export default Profile;
