import { useEffect, useState } from "react";
import api from "../../api.js";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { setPageTitle } from "../../utils.jsx";
import Input from "../../components/Input.jsx";
import GoogleSignInButton from "../../components/GoogleSignInButton.jsx";
import AuthLayout from "../../components/AuthLayout.jsx";

function getDashboardPath(role) {
  switch (role?.toLowerCase()) {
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

function Signup() {
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState("");
  const [googleCredential, setGoogleCredential] = useState("");
  const [googleProfile, setGoogleProfile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    invitationCode: "",
    collegeName: "",
    adminInvitationCode: "",
  });

  useEffect(() => {
    setPageTitle("Sign Up");

    // Resume registration if Login redirected a new Google user here.
    const pendingGoogle = location.state?.googleRegistration;

    if (pendingGoogle?.credential && pendingGoogle?.profile) {
      setGoogleCredential(pendingGoogle.credential);
      setGoogleProfile(pendingGoogle.profile);

      setForm((prev) => ({
        ...prev,
        name: pendingGoogle.profile.name || "",
        email: pendingGoogle.profile.email || "",
      }));

      setStep(2);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "role") {
      setCreatedCode("");
    }
  };

  const saveUserSession = (data) => {
    const user = data.user || {};
    const role = (user.role || data.role || "").toLowerCase();
    const userId = user.userId || user._id || user.id || data.userId;

    if (!data.token || !role || !userId) {
      throw new Error("The server returned incomplete account information.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", role);
    localStorage.setItem("userId", String(userId));
    localStorage.setItem(
      "userData",
      JSON.stringify({
        ...user,
        id: String(userId),
        role,
      })
    );

    if (user.name) {
      localStorage.setItem("name", user.name);
    }

    const collegeId =
      typeof user.collegeId === "object"
        ? user.collegeId?._id
        : user.collegeId;

    if (collegeId) {
      localStorage.setItem("collegeId", String(collegeId));
    } else {
      localStorage.removeItem("collegeId");
    }

    navigate(getDashboardPath(role), { replace: true });
  };

  // Step 1: Continue with Google.
  const handleGoogleAuthSuccess = (data) => {
    // Existing user: use their saved database role.
    if (!data.isNewUser) {
      try {
        saveUserSession(data);
        toast.success(data.message || "Login successful!");
      } catch (error) {
        toast.error(error.message);
      }
      return;
    }

    // New user: continue to Step 2 without creating the account yet.
    if (!data.googleCredential || !data.googleProfile) {
      toast.error(
        "Google verified, but registration information is missing. Please try again."
      );
      return;
    }

    setGoogleCredential(data.googleCredential);
    setGoogleProfile(data.googleProfile);

    setForm((prev) => ({
      ...prev,
      name: data.googleProfile.name || "",
      email: data.googleProfile.email || "",
      password: "",
    }));

    setStep(2);
    toast.success("Google verified! Complete your registration.");
  };

  // Step 1: Continue with email and password.
  const handleBasicDetailsSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      toast.error("Please enter your name, email and password.");
      return;
    }

    if (form.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    setStep(2);
  };

  // Step 2: Validate details and register.
  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();

    if (form.role === "admin") {
      if (
        !form.collegeName.trim() ||
        !form.adminInvitationCode.trim()
      ) {
        toast.error("Enter your college name and invitation code.");
        return;
      }
    } else if (!form.invitationCode.trim()) {
      toast.error("Enter your college invitation code.");
      return;
    }

    try {
      setLoading(true);
      setCreatedCode("");

      let endpoint;
      let payload;

      if (googleCredential) {
        endpoint = "/api/auth/google";

        payload = {
          credential: googleCredential,
          action: "register",
          role: form.role,
          ...(form.role === "admin"
            ? {
                collegeName: form.collegeName.trim(),
                adminInvitationCode: form.adminInvitationCode.trim(),
              }
            : {
                invitationCode: form.invitationCode.trim(),
              }),
        };
      } else if (form.role === "admin") {
        endpoint = "/api/auth/register/admin";

        payload = {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          collegeName: form.collegeName.trim(),
          adminInvitationCode: form.adminInvitationCode.trim(),
        };
      } else {
        endpoint =
          form.role === "student"
            ? "/api/auth/register/student"
            : "/api/auth/register/alumni";

        payload = {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          invitationCode: form.invitationCode.trim(),
        };
      }

      const response = await api.post(endpoint, payload);

      const data = response.data;

      // Google registration should create the account and return a JWT.
      if (googleCredential) {
        saveUserSession(data);
        toast.success(data.message || "Registration successful!");
        return;
      }

      toast.success(data.message || "Registration successful!");

      if (form.role === "admin") {
        if (data.invitationCode) {
          setCreatedCode(data.invitationCode);
        } else {
          toast.error(
            "Registration succeeded, but the server did not return an invitation code."
          );
        }
      } else {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const cancelGoogleRegistration = () => {
    setGoogleCredential("");
    setGoogleProfile(null);
    setStep(1);

    setForm({
      name: "",
      email: "",
      password: "",
      role: "student",
      invitationCode: "",
      collegeName: "",
      adminInvitationCode: "",
    });
  };

  return (
    <AuthLayout>
      <div className="an-auth-card an-auth-signup-card">
        <div className="an-auth-heading">
          <span className="an-auth-eyebrow"><UsersRound size={15} aria-hidden="true" /> Join your college network</span>
          <h1>{step === 1 ? "Create Account" : "Complete Registration"}</h1>
          <p>
            {step === 1
              ? "Start building meaningful connections with your college community."
              : "Choose how you would like to take part in Alumni Nexus."}
          </p>
        </div>

        <div className="an-auth-steps" aria-label={`Registration step ${step} of 2`}>
          <span className={step >= 1 ? "is-current" : ""}>Your details</span>
          <i />
          <span className={step >= 2 ? "is-current" : ""}>Your community</span>
        </div>

        {step === 1 && (
          <>
            <form className="an-auth-form" onSubmit={handleBasicDetailsSubmit}>
              <div className="an-auth-field">
                <label htmlFor="signup-name">Full name</label>
                <Input
                  id="signup-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="an-auth-field">
                <label htmlFor="signup-email">Email address</label>
                <Input
                  id="signup-email"
                  type="email"
                  name="email"
                  placeholder="you@college.edu"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="an-auth-field">
                <label htmlFor="signup-password">Create password</label>
                <div className="an-auth-input-wrap">
                  <Input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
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
                <small className="an-auth-hint">Use at least 8 characters.</small>
              </div>

              <button type="submit" className="an-auth-submit">
                Continue <ArrowRight size={17} aria-hidden="true" />
              </button>
            </form>

            <div className="an-auth-divider"><span>or continue with</span></div>
            <div className="an-auth-google">
              <GoogleSignInButton
                action="register"
                onSuccess={handleGoogleAuthSuccess}
                onError={(message) => toast.error(message)}
              />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            {googleCredential && (
              <div className="an-auth-verified">
                <ShieldCheck size={18} aria-hidden="true" />
                <span><strong>Google account verified</strong><small>{googleProfile?.email || form.email}</small></span>
              </div>
            )}

            <form className="an-auth-form" onSubmit={handleRegistrationSubmit}>
              <fieldset className="an-auth-role-fieldset">
                <legend>Choose your account type</legend>
                <div className="an-auth-role-grid" role="radiogroup" aria-label="Choose registration type">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.role === "student"}
                    className={`an-auth-role-card ${form.role === "student" ? "is-selected" : ""}`}
                    onClick={() => {
                      setForm((previous) => ({ ...previous, role: "student" }));
                      setCreatedCode("");
                    }}
                  >
                    <span className="an-auth-role-icon"><GraduationCap size={21} aria-hidden="true" /></span>
                    <strong>Student</strong>
                    <small>Find mentors, referrals and career opportunities.</small>
                    <i aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.role === "alumni"}
                    className={`an-auth-role-card ${form.role === "alumni" ? "is-selected" : ""}`}
                    onClick={() => {
                      setForm((previous) => ({ ...previous, role: "alumni" }));
                      setCreatedCode("");
                    }}
                  >
                    <span className="an-auth-role-icon"><UsersRound size={20} aria-hidden="true" /></span>
                    <strong>Alumni</strong>
                    <small>Guide students and share your experience.</small>
                    <i aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  className={`an-auth-admin-role ${form.role === "admin" ? "is-selected" : ""}`}
                  aria-pressed={form.role === "admin"}
                  onClick={() => {
                    setForm((previous) => ({ ...previous, role: "admin" }));
                    setCreatedCode("");
                  }}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  Register as a college administrator
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </fieldset>

              {form.role === "student" && (
                <div className="an-auth-role-details">
                  <div className="an-auth-detail-heading">
                    <GraduationCap size={19} aria-hidden="true" />
                    <span><strong>Student Registration</strong><small>Verify your connection to the college.</small></span>
                  </div>
                  <div className="an-auth-field">
                    <label htmlFor="student-invitation">College invitation code</label>
                    <Input
                      id="student-invitation"
                      type="text"
                      name="invitationCode"
                      placeholder="Enter your invitation code"
                      value={form.invitationCode}
                      onChange={handleChange}
                      required
                    />
                    <small className="an-auth-hint">Get this code from your college administrator.</small>
                  </div>
                </div>
              )}

              {form.role === "alumni" && (
                <div className="an-auth-role-details">
                  <div className="an-auth-detail-heading">
                    <UsersRound size={19} aria-hidden="true" />
                    <span><strong>Alumni Registration</strong><small>Connect with the next generation.</small></span>
                  </div>
                  <div className="an-auth-field">
                    <label htmlFor="alumni-invitation">College invitation code</label>
                    <Input
                      id="alumni-invitation"
                      type="text"
                      name="invitationCode"
                      placeholder="Enter your invitation code"
                      value={form.invitationCode}
                      onChange={handleChange}
                      required
                    />
                    <small className="an-auth-hint">Get this code from your college administrator.</small>
                  </div>
                </div>
              )}

              {form.role === "admin" && (
                <div className="an-auth-role-details">
                  <div className="an-auth-detail-heading">
                    <ShieldCheck size={19} aria-hidden="true" />
                    <span><strong>College Administrator</strong><small>Set up your verified college community.</small></span>
                  </div>
                  <div className="an-auth-field">
                    <label htmlFor="college-name">College name</label>
                    <Input
                      id="college-name"
                      type="text"
                      name="collegeName"
                      placeholder="Enter college name"
                      value={form.collegeName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="an-auth-field">
                    <label htmlFor="admin-invitation">Admin authorization code</label>
                    <Input
                      id="admin-invitation"
                      type="text"
                      name="adminInvitationCode"
                      placeholder="Enter your setup code"
                      value={form.adminInvitationCode}
                      onChange={handleChange}
                      required
                    />
                    <small className="an-auth-hint">Use the setup code issued to your college.</small>
                  </div>
                </div>
              )}

              <button type="submit" className="an-auth-submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : form.role === "admin"
                    ? "Create College Account"
                    : "Complete Registration"}
                {!loading && <ArrowRight size={17} aria-hidden="true" />}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  if (googleCredential) {
                    cancelGoogleRegistration();
                  } else {
                    setStep(1);
                  }
                }}
                className="an-auth-back"
              >
                <ArrowLeft size={16} aria-hidden="true" /> Back to your details
              </button>
            </form>
          </>
        )}

        {createdCode && (
          <div className="an-auth-generated-code">
            <h2>College registered successfully</h2>
            <p>Share this invitation code with your students and alumni.</p>
            <div>
              <code>{createdCode}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(createdCode);
                    toast.success("Code copied!");
                  } catch {
                    toast.error("Unable to copy code.");
                  }
                }}
              >
                Copy
              </button>
            </div>
            <button type="button" className="an-auth-submit" onClick={() => navigate("/login")}>
              Go to Login <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        )}

        <p className="an-auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
      <Toaster position="top-right" />
    </AuthLayout>
  );
}

export default Signup;
