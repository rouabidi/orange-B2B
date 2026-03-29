import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function injectSpinKeyframe() {
  if (document.getElementById("spin-kf")) return;
  const s = document.createElement("style");
  s.id = "spin-kf";
  s.textContent = "@keyframes spin { to { transform: rotate(360deg); } }";
  document.head.appendChild(s);
}

function Spinner() {
  useEffect(() => { injectSpinKeyframe(); }, []);
  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#fff7f0", gap:16, fontFamily:"'Segoe UI',Arial,sans-serif" }}>
      <div style={{ background:"#FF6600", borderRadius:6, padding:"8px 20px", color:"white", fontWeight:800, fontSize:18, letterSpacing:1 }}>orange</div>
      <div style={{ width:36, height:36, border:"3px solid rgba(255,102,0,0.15)", borderTopColor:"#FF6600", borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />
    </div>
  );
}

export default function PrivateRoute({ children, roles = null }) {
  const { user, loading, hasRole } = useAuth();
  if (loading) return <Spinner />;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !hasRole(roles)) return <Navigate to="/unauthorized" replace />;
  return children;
}