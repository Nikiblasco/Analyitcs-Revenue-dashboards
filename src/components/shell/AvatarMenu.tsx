import { LogOut } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { GREETING_NAME } from "../../config";
import { useAuth } from "../../context/AuthContext";
import { SETTINGS_NAV, type PageKey } from "../../nav";

/** "Mrs. Eguruanya" -> "E" (first letter of the last word). */
function getInitial(name: string): string {
  const words = name.trim().split(/\s+/);
  const last = words[words.length - 1] ?? "";

  return last.charAt(0).toUpperCase() || "?";
}

type AvatarMenuProps = {
  onNavigate: (page: PageKey) => void;
};

export default function AvatarMenu({ onNavigate }: AvatarMenuProps) {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const SettingsIcon = SETTINGS_NAV.icon;

  return (
    <div className="avatar-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="avatar-button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        {getInitial(GREETING_NAME)}
      </button>

      {open && (
        <div className="avatar-popover" id={menuId} role="menu">
          <button
            type="button"
            role="menuitem"
            className="avatar-item"
            onClick={() => {
              setOpen(false);
              onNavigate(SETTINGS_NAV.page);
            }}
          >
            <SettingsIcon size={18} aria-hidden="true" />
            {SETTINGS_NAV.label}
          </button>

          <button
            type="button"
            role="menuitem"
            className="avatar-item"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            <LogOut size={18} aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
