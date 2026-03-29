import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// ── Icônes ────────────────────────────────────────────────────────────────────
const OrangeLogo = () => (
  <svg viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 140, height: 46 }}>
    <rect width="120" height="40" rx="4" fill="#FF6600" />
    <text x="12" y="28" fontFamily="'Helvetica Neue', Arial, sans-serif" fontWeight="700" fontSize="22" fill="white" letterSpacing="1">orange</text>
  </svg>
);

const EyeIcon = ({ open }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
    ) : (
      <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></>
    )}
  </svg>
);

const CheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const XIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF6600" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

// ── Helpers ───────────────────────────────────────────────────────────────────
const getPasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: "", color: "#e0e0e0" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const map = [
    { score: 1, label: "Faible",  color: "#e53935" },
    { score: 2, label: "Moyen",   color: "#FB8C00" },
    { score: 3, label: "Bon",     color: "#FFB300" },
    { score: 4, label: "Fort",    color: "#43A047" },
  ];
  return map[score - 1] || { score: 0, label: "", color: "#e0e0e0" };
};

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ── Composant principal ───────────────────────────────────────────────────────
export default function Login() {
  const navigate  = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail]             = useState("");
  const [password, setPassword]       = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe]   = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [submitted, setSubmitted]     = useState(false);
  const [loading, setLoading]         = useState(false);
  const [showPwdHints, setShowPwdHints] = useState(false);
  const [mounted, setMounted]         = useState(false);
  const [apiError, setApiError]       = useState("");   // ← erreur backend

  const strength   = getPasswordStrength(password);
  const emailValid = validateEmail(email);
  const emailError = submitted && !emailValid;

  const pwdRules = [
    { label: "Au moins 8 caractères", ok: password.length >= 8 },
    { label: "Une lettre majuscule",  ok: /[A-Z]/.test(password) },
    { label: "Un chiffre",            ok: /[0-9]/.test(password) },
    { label: "Un caractère spécial",  ok: /[^A-Za-z0-9]/.test(password) },
  ];

  // Animation d'entrée
  useEffect(() => { setTimeout(() => setMounted(true), 50); }, []);

  // Si déjà connecté → dashboard directement
  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  // ── Soumission du formulaire ──────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setApiError("");

    if (!emailValid || !password) return;

    setLoading(true);
    try {
      const data = await login(email, password);

      // Si 1er login → changer mot de passe obligatoire
      if (data.must_change_password) {
        sessionStorage.setItem("must_change_password", "true");
        navigate("/change-password", { replace: true });
        return;
      }

      // Connexion réussie → dashboard
      navigate("/dashboard", { replace: true });

    } catch (err) {
      setApiError(err.message || "Identifiants incorrects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #fff7f0 0%, #fff 40%, #fff3e8 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
      position: "relative", overflow: "hidden",
    }}>
      {/* Décors de fond */}
      <div style={{ position: "absolute", top: -80, right: -80, width: 340, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,102,0,0.13) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -60, left: -60, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,102,0,0.09) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "38%", left: -30, width: 90, height: 90, borderRadius: "50%", background: "rgba(255,102,0,0.06)", pointerEvents: "none" }} />

      {/* Carte */}
      <div style={{
        background: "white", borderRadius: 20,
        boxShadow: "0 8px 48px rgba(255,102,0,0.10), 0 2px 16px rgba(0,0,0,0.07)",
        padding: "44px 44px 36px", width: "100%", maxWidth: 420,
        position: "relative",
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.55s cubic-bezier(.4,0,.2,1), transform 0.55s cubic-bezier(.4,0,.2,1)",
      }}>
        {/* Barre orange */}
        <div style={{ position: "absolute", top: 0, left: 24, right: 24, height: 4, background: "linear-gradient(90deg, #FF6600 0%, #FF9933 100%)", borderRadius: "0 0 6px 6px" }} />

        {/* Logo */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
          <OrangeLogo />
          <div style={{ marginTop: 16, fontSize: 13, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 500 }}>
            Plateforme B2B Intelligente
          </div>
        </div>

        <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a1a", margin: "0 0 4px", textAlign: "center", letterSpacing: "-0.3px" }}>
          Connexion
        </h2>
        <p style={{ textAlign: "center", color: "#999", fontSize: 13.5, marginBottom: 28, marginTop: 4 }}>
          Bienvenue — accédez à votre espace
        </p>

        {/* ── Erreur API (compte verrouillé, identifiants incorrects…) ──── */}
        {apiError && (
          <div style={{
            background: "#fff5f5", border: "1px solid #ffd0d0",
            borderRadius: 10, padding: "11px 14px", marginBottom: 18,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#e53935" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span style={{ fontSize: 12.5, color: "#e53935", fontWeight: 500 }}>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off">
          {/* Email */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#555", marginBottom: 6, letterSpacing: "0.03em" }}>
              Adresse e-mail
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setApiError(""); }}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                placeholder="exemple@orange.com"
                style={{
                  width: "100%", padding: "11px 42px 11px 14px", borderRadius: 10,
                  border: emailError ? "1.5px solid #e53935" : focusedField === "email" ? "1.5px solid #FF6600" : "1.5px solid #e8e8e8",
                  fontSize: 14, color: "#1a1a1a",
                  background: focusedField === "email" ? "#fffaf7" : "#fafafa",
                  outline: "none", transition: "border 0.2s, background 0.2s", boxSizing: "border-box",
                }}
              />
              {email && (
                <span style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", color: emailValid ? "#43A047" : "#e53935", display: "flex", alignItems: "center" }}>
                  {emailValid ? <CheckIcon /> : <XIcon />}
                </span>
              )}
            </div>
            {emailError && <div style={{ color: "#e53935", fontSize: 11.5, marginTop: 5, paddingLeft: 2 }}>Veuillez entrer une adresse e-mail valide.</div>}
          </div>

          {/* Mot de passe */}
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#555", marginBottom: 6, letterSpacing: "0.03em" }}>
              Mot de passe
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setShowPwdHints(true); setApiError(""); }}
                onFocus={() => { setFocusedField("password"); setShowPwdHints(true); }}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••"
                style={{
                  width: "100%", padding: "11px 42px 11px 14px", borderRadius: 10,
                  border: (submitted && !password) ? "1.5px solid #e53935" : focusedField === "password" ? "1.5px solid #FF6600" : "1.5px solid #e8e8e8",
                  fontSize: 15, color: "#1a1a1a",
                  background: focusedField === "password" ? "#fffaf7" : "#fafafa",
                  outline: "none", transition: "border 0.2s, background 0.2s", boxSizing: "border-box",
                  letterSpacing: password && !showPassword ? "0.2em" : "normal",
                }}
              />
              <button type="button" onClick={() => setShowPassword(v => !v)}
                style={{ position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#aaa", padding: 2, display: "flex", alignItems: "center", transition: "color 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#FF6600"}
                onMouseLeave={e => e.currentTarget.style.color = "#aaa"}
                tabIndex={-1}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {submitted && !password && <div style={{ color: "#e53935", fontSize: 11.5, marginTop: 5, paddingLeft: 2 }}>Le mot de passe est requis.</div>}
          </div>

          {/* Barre de force */}
          {password && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i <= strength.score ? strength.color : "#eee", transition: "background 0.3s" }} />
                ))}
              </div>
              <div style={{ fontSize: 11.5, color: strength.color, fontWeight: 600, textAlign: "right" }}>{strength.label}</div>
            </div>
          )}

          {/* Critères de sécurité */}
          {showPwdHints && password && (
            <div style={{ background: "#fffaf7", border: "1px solid #ffe0c8", borderRadius: 10, padding: "12px 14px", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <ShieldIcon />
                <span style={{ fontSize: 12, fontWeight: 700, color: "#FF6600", letterSpacing: "0.04em" }}>Critères de sécurité</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px 8px" }}>
                {pwdRules.map((rule, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ color: rule.ok ? "#43A047" : "#ccc", display: "flex", alignItems: "center", flexShrink: 0 }}>
                      {rule.ok ? <CheckIcon /> : <XIcon />}
                    </span>
                    <span style={{ fontSize: 11.5, color: rule.ok ? "#333" : "#bbb" }}>{rule.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Se souvenir + mot de passe oublié */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, marginTop: showPwdHints && password ? 0 : 10 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", userSelect: "none" }}>
              <div onClick={() => setRememberMe(v => !v)} style={{
                width: 18, height: 18, border: rememberMe ? "none" : "1.5px solid #ddd",
                borderRadius: 5, background: rememberMe ? "#FF6600" : "white",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s", flexShrink: 0, cursor: "pointer",
              }}>
                {rememberMe && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
              </div>
              <span style={{ fontSize: 13, color: "#666" }}>Se souvenir de moi</span>
            </label>
            <a href="#" style={{ fontSize: 12.5, color: "#FF6600", textDecoration: "none", fontWeight: 600, transition: "opacity 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
              onMouseLeave={e => e.currentTarget.style.opacity = "1"}
            >
              Mot de passe oublié ?
            </a>
          </div>

          {/* Bouton Se connecter */}
          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "13px",
            background: loading ? "#ffb380" : "linear-gradient(90deg, #FF6600 0%, #FF8C00 100%)",
            color: "white", border: "none", borderRadius: 11,
            fontSize: 15, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            letterSpacing: "0.03em",
            boxShadow: loading ? "none" : "0 4px 18px rgba(255,102,0,0.28)",
            transition: "all 0.2s",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow = "0 6px 24px rgba(255,102,0,0.38)"; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.boxShadow = "0 4px 18px rgba(255,102,0,0.28)"; }}
          >
            {loading ? (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" style={{ animation: "spin 0.8s linear infinite" }}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Connexion en cours…
              </>
            ) : "Se connecter"}
          </button>
        </form>

        {/* Footer */}
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center", color: "#bbb", fontSize: 11.5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FF6600" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Connexion sécurisée — Orange Business Services
          </div>
          <div style={{ marginTop: 10, fontSize: 11, color: "#ccc" }}>
            © {new Date().getFullYear()} Orange. Tous droits réservés.
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}