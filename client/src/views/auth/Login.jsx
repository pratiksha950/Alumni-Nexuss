import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "../../api.js";
import { isUserLoggedIn, setPageTitle } from "../../utils.jsx";
import Input from "../../components/Input.jsx";
import GoogleSignInButton from "../../components/GoogleSignInButton.jsx";
import AuthLayout from "../../components/AuthLayout.jsx";

function getDashboardPath(role) {
  const normalizedRole = String(role || "").toLowerCase().trim();

  switch (normalizedRole) {
    case "student":
      return "/student/dashboard";
    case "alumni":
      return "/alumni/dashboard";
    case "admin":
      return "/admin/dashboard";
    default:
      return "/login";
  }
}

function saveUserSession(data) {
  const user = data.user || {};
  const role = String(user.role || data.role || "").toLowerCase().trim();
  const userId = user.id || user._id || data.userId;
  const token = data.token;
  const name = user.name || data.name;

  if (!token || !role || !userId) {
    throw new Error("Login information is incomplete. Please try again.");
  }

  const dashboardPath = getDashboardPath(role);
  if (dashboardPath === "/login") {
    throw new Error("Unknown user role. Please contact the administrator.");
  }

  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
  localStorage.setItem("userId", String(userId));
  if (name) localStorage.setItem("name", name);

  localStorage.setItem(
    "userData",
    JSON.stringify({ ...user, id: String(userId), role, name }),
  );

  const collegeId =
    typeof user.collegeId === "object" ? user.collegeId?._id : user.collegeId;

  if (collegeId) {
    localStorage.setItem("collegeId", String(collegeId));
  } else {
    localStorage.removeItem("collegeId");
  }

  return dashboardPath;
}

function Login({ adminOnly = false }) {
  const [form, setForm] = useState(() => ({
    email: localStorage.getItem("rememberedEmail") || "",
    password: "",
  }));
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    Boolean(localStorage.getItem("rememberedEmail")),
  );
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle(adminOnly ? "Admin Login" : "Login");
    if (!isUserLoggedIn()) return;

    try {
      const storedUser = JSON.parse(localStorage.getItem("userData") || "{}");
      const role = String(
        localStorage.getItem("role") || storedUser.role || "",
      ).toLowerCase().trim();
      const dashboardPath = getDashboardPath(role);

      if (dashboardPath !== "/login" && (!adminOnly || role === "admin")) {
        navigate(dashboardPath, { replace: true });
      }
    } catch (error) {
      console.error("Unable to read saved user data:", error);
    }
  }, [adminOnly, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const checkAdminRole = (data) => {
    if (!adminOnly) return true;
    const role = String(data.user?.role || data.role || "").toLowerCase();
    if (role === "admin") return true;
    toast.error("This sign-in page is for administrator accounts.");
    return false;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.email.trim() || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/api/auth/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (!checkAdminRole(response.data)) return;

      const dashboardPath = saveUserSession(response.data);
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", form.email.trim().toLowerCase());
      } else {
        localStorage.removeItem("rememberedEmail");
      }
      toast.success(response.data.message || "Login successful!");
      navigate(dashboardPath, { replace: true });
    } catch (error) {
      console.error("Login error:", error.response?.data || error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuthSuccess = (data) => {
    if (data.isNewUser) {
      if (adminOnly) {
        toast.error("No administrator account was found for this Google sign-in.");
        return;
      }

      if (!data.googleCredential || !data.googleProfile) {
        toast.error("Google registration information is missing. Please try again.");
        return;
      }

      navigate("/signup", {
        state: {
          googleRegistration: {
            credential: data.googleCredential,
            profile: data.googleProfile,
          },
        },
      });
      toast.success("Google verified. Please complete registration.");
      return;
    }

    try {
      if (!checkAdminRole(data)) return;
      const dashboardPath = saveUserSession(data);
      toast.success(data.message || "Google login successful!");
      navigate(dashboardPath, { replace: true });
    } catch (error) {
      console.error("Google login error:", error);
      toast.error(error.message || "Google login failed.");
    }
  };

  const openForgotPassword = () => {
    setForgotEmail(form.email);
    setResetUrl("");
    setForgotOpen(true);
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error("Enter the email address for your account.");
      return;
    }

    try {
      setForgotLoading(true);
      const response = await api.post("/api/auth/forgot-password", {
        email: forgotEmail.trim().toLowerCase(),
      });
      setResetUrl(response.data.devResetUrl || "");
      toast.success(
        response.data.message || "If an account exists, a reset link has been sent.",
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Unable to request a password reset.",
      );
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="an-auth-card">
        <div className="an-auth-heading">
          <span className="an-auth-eyebrow">
            {adminOnly ? <ShieldCheck size={15} /> : <KeyRound size={15} />}
            {adminOnly ? "Administrator access" : "Your network awaits"}
          </span>
          <h1>{adminOnly ? "Admin Login" : "Welcome Back"}</h1>
          <p>
            {adminOnly
              ? "Sign in with your college administrator account."
              : "Sign in to pick up where your community left off."}
          </p>
        </div>

        <form className="an-auth-form" onSubmit={handleSubmit}>
          <div className="an-auth-field">
            <label htmlFor="login-email">Email address</label>
            <div className="an-auth-input-wrap">
              <Mail size={17} aria-hidden="true" />
              <Input
                id="login-email"
                type="email"
                name="email"
                placeholder="you@college.edu"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="an-auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="an-auth-input-wrap">
              <LockKeyhole size={17} aria-hidden="true" />
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
              <button
                className="an-auth-password-toggle"
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div className="an-auth-form-options">
            <label className="an-auth-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>Remember me</span>
            </label>
            <button type="button" className="an-auth-text-link" onClick={openForgotPassword}>
              Forgot password?
            </button>
          </div>

          <button className="an-auth-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : adminOnly ? "Sign in as Admin" : "Login"}
            {!loading && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>

        <div className="an-auth-divider"><span>or continue with</span></div>
        <div className="an-auth-google">
          <GoogleSignInButton
            action="login"
            onSuccess={handleGoogleAuthSuccess}
            onError={(message) => toast.error(message)}
          />
        </div>

        <p className="an-auth-switch">
          Don&apos;t have an account? <Link to="/signup">Create account</Link>
        </p>

        {!adminOnly ? (
          <Link className="an-auth-admin-link" to="/admin/login">
            <ShieldCheck size={15} aria-hidden="true" /> Admin sign in
          </Link>
        ) : (
          <Link className="an-auth-admin-link" to="/login">
            Sign in as a student or alumni
          </Link>
        )}
      </div>

      {forgotOpen && (
        <div className="an-auth-modal-backdrop">
          <section className="an-auth-modal" role="dialog" aria-modal="true" aria-labelledby="forgot-title">
            <button
              type="button"
              className="an-auth-modal-close"
              aria-label="Close password reset dialog"
              onClick={() => setForgotOpen(false)}
            >
              ×
            </button>
            <span className="an-auth-modal-icon"><Mail size={20} aria-hidden="true" /></span>
            <h2 id="forgot-title">Reset your password</h2>
            <p>Enter your account email and we&apos;ll help you get back in.</p>
            <form className="an-auth-form" onSubmit={handleForgotPassword}>
              <div className="an-auth-field">
                <label htmlFor="forgot-email">Email address</label>
                <div className="an-auth-input-wrap">
                  <Mail size={17} aria-hidden="true" />
                  <Input
                    id="forgot-email"
                    type="email"
                    name="forgotEmail"
                    placeholder="you@college.edu"
                    value={forgotEmail}
                    onChange={(event) => setForgotEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="an-auth-submit" disabled={forgotLoading}>
                {forgotLoading ? "Sending..." : "Send reset link"}
                {!forgotLoading && <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </form>
            {resetUrl && (
              <p className="an-auth-dev-reset">
                Development reset link: <a href={resetUrl}>Open password reset</a>
              </p>
            )}
          </section>
        </div>
      )}
      <Toaster position="top-right" />
    </AuthLayout>
  );
}

export default Login;
