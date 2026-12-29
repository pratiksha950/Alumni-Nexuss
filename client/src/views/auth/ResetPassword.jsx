import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "../../api.js";
import { setPageTitle } from "../../utils.jsx";
import Input from "../../components/Input.jsx";
import AuthLayout from "../../components/AuthLayout.jsx";

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    setPageTitle("Reset Password");
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post(
        `/api/auth/reset-password/${encodeURIComponent(token)}`,
        { password },
      );
      toast.success(response.data.message || "Password reset successfully.");
      setUpdated(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Unable to reset your password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="an-auth-card">
        <div className="an-auth-heading">
          <span className="an-auth-eyebrow"><ShieldCheck size={15} aria-hidden="true" /> Secure your account</span>
          <h1>Choose a new password</h1>
          <p>Use a strong password with at least 8 characters.</p>
        </div>
        {updated ? (
          <div className="an-auth-reset-success" role="status">
            <ShieldCheck size={23} aria-hidden="true" />
            <p>Your password has been updated. You can now sign in with it.</p>
            <Link to="/login" className="an-auth-submit">Go to Login <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        ) : (
          <>
            <form className="an-auth-form" onSubmit={handleSubmit}>
              <div className="an-auth-field">
                <label htmlFor="reset-password">New password</label>
                <div className="an-auth-input-wrap">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <Input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="an-auth-password-toggle"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
              <div className="an-auth-field">
                <label htmlFor="reset-confirm-password">Confirm new password</label>
                <div className="an-auth-input-wrap">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <Input
                    id="reset-confirm-password"
                    type={showConfirmation ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="an-auth-password-toggle"
                    aria-label={showConfirmation ? "Hide confirmation" : "Show confirmation"}
                    aria-pressed={showConfirmation}
                    onClick={() => setShowConfirmation((visible) => !visible)}
                  >
                    {showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
              <button type="submit" className="an-auth-submit" disabled={loading}>
                {loading ? "Updating password..." : "Update password"}
                {!loading && <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </form>
            <p className="an-auth-switch"><Link to="/login">Back to Login</Link></p>
          </>
        )}
      </div>
      <Toaster position="top-right" />
    </AuthLayout>
  );
};

export default ResetPassword;
