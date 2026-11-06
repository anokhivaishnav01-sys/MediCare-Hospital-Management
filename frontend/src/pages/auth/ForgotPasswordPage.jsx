import { useState } from "react";
import { Link } from "react-router-dom";
import { authAPI } from "../../services/api";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await authAPI.forgotPassword({
        email,
      });

      setSent(true);

      toast.success(
        response.data?.message ||
          "Password reset link has been sent to your email."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to send reset link"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="card w-full max-w-md">

        <h1 className="text-2xl font-bold mb-2">
          Forgot Password?
        </h1>

        <p className="text-sm text-gray-500 mb-6">
          Enter your registered email address and we will
          send you a password reset link.
        </p>

        {sent ? (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm">
            <p className="font-semibold mb-1">
              Reset link sent!
            </p>

            <p>
              If an account exists with this email, a
              password reset link has been sent to your
              inbox. Please check your email.
            </p>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="space-y-4"
          >
            <input
              className="input"
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading
                ? "Sending..."
                : "Send Reset Link"}
            </button>
          </form>
        )}

        <Link
          className="block text-center mt-5 text-sm text-primary-600"
          to="/login"
        >
          Back to login
        </Link>

      </div>
    </div>
  );
}