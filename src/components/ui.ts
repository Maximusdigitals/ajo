// Shared styles. One green accent, soft cards, big type, lots of white
// space. Every button gets the .press class for the 0.97 press state.
export const GREEN = "#0e6b4f";
export const GREEN_DEEP = "#0a4d39";
export const GREEN_SOFT = "#e6f2ec";
export const INK = "#14201b";
export const MUTED = "#5c6b64";
export const LINE = "#e3e8e5";
export const PAPER = "#f7f8f6";

export const primaryBtn: React.CSSProperties = {
  display: "block",
  width: "100%",
  minHeight: 52,
  borderRadius: 999,
  border: "none",
  background: GREEN,
  color: "#fff",
  fontWeight: 700,
  fontSize: 17,
  cursor: "pointer",
};

export const ghostBtn: React.CSSProperties = {
  minHeight: 44,
  minWidth: 44,
  borderRadius: 999,
  border: "1px solid #d5dbd7",
  background: "#fff",
  color: INK,
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  padding: "10px 16px",
};

export const card: React.CSSProperties = {
  background: "#fff",
  border: `1px solid ${LINE}`,
  borderRadius: 24,
  padding: 20,
  boxShadow: "0 1px 3px rgba(20, 32, 27, 0.05)",
};

export const sectionTitle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  letterSpacing: "-0.01em",
  margin: "0 0 12px",
};

export const label: React.CSSProperties = {
  display: "block",
  fontSize: 14,
  fontWeight: 700,
  marginBottom: 8,
};

export const inputStyle: React.CSSProperties = {
  width: "100%",
  minHeight: 48,
  borderRadius: 12,
  border: "1px solid #d5dbd7",
  padding: "10px 14px",
  fontSize: 16,
  background: "#fff",
  color: INK,
};

export const demoPill: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: GREEN,
  background: GREEN_SOFT,
  borderRadius: 999,
  padding: "4px 10px",
};

export const demoLine: React.CSSProperties = {
  fontSize: 13,
  color: MUTED,
  textAlign: "center",
  margin: "12px 0 0",
};
