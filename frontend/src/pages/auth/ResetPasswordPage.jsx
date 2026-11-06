import { useState } from "react";
import {
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import { authAPI } from "../../services/api";
import toast from "react-hot-toast";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error(
        "Invalid or missing password reset link."
      );
      return;
    }

    if (password.length < 6) {
      toast.error(
        "Password must be at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await authAPI.resetPassword({
        token,
        password,
      });

      toast.success(
        "Password reset successfully. Please login."
      );

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Password reset failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={submit}
        className="card w-full max-w-md space-y-4"
      >
        <h1 className="text-2xl font-bold">
          Reset Password
        </h1>

        <p className="text-sm text-gray-500">
          Enter your new password below.
        </p>

        <input
          className="input"
          type="password"
          minLength={6}
          required
          placeholder="New password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <input
          className="input"
          type="password"
          minLength={6}
          required
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading
            ? "Resetting..."
            : "Reset Password"}
        </button>
      </form>
    </div>
  );
}