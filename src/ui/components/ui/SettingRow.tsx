import React from "react";
import "./SettingRow.css";

/**
 * One row of settings: what it is on the left, and the one thing you can do
 * about it on the right.
 */
export const SettingRow: React.FC<{
  title: string;
  detail?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, detail, children }) => (
  <li className="setting">
    <div className="setting-text">
      <span className="setting-title">{title}</span>
      {detail && <span className="setting-detail">{detail}</span>}
    </div>
    <div className="setting-control">{children}</div>
  </li>
);

/** On or off, there and then. */
export const Toggle: React.FC<{ label: string; checked: boolean; onChange: (on: boolean) => void }> = ({
  label,
  checked,
  onChange,
}) => (
  <input
    type="checkbox"
    role="switch"
    className="switch"
    aria-label={label}
    checked={checked}
    onChange={(event) => onChange(event.target.checked)}
  />
);
