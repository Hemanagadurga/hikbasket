import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
} from "lucide-react";

import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

import {
  useUserAuth,
} from "../context/UserAuthContext";

function UserLogin() {
  const navigate = useNavigate();

  const { loginUser } =
    useUserAuth();

  const [formData, setFormData] =
    useState({
      email: "",
      password: "",
    });

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrorMessage("");
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const email =
      formData.email
        .trim()
        .toLowerCase();

    const password =
      formData.password;

    if (!email || !password) {
      setErrorMessage(
        "Please enter your email and password."
      );

      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const response =
        await api.post(
          "/users/auth/login",
          {
            email,
            password,
          }
        );

      const {
        token,
        user,
      } = response.data;

      loginUser({
        token,
        user,
      });

      navigate("/account");
    } catch (error) {
      console.error(
        "User login failed:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to login."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <LogIn size={28} />
          </div>

          <p className="section-label">
            Customer account
          </p>

          <h1>
            Login to HikBasket
          </h1>

          <p>
            Access your customer
            profile and saved
            preferences.
          </p>
        </div>

        <form
          className="auth-form"
          onSubmit={
            handleSubmit
          }
        >
          <div className="form-group">
            <label htmlFor="customer-email">
              Email address
            </label>

            <div className="input-with-icon">
              <Mail size={19} />

              <input
                id="customer-email"
                name="email"
                type="email"
                value={
                  formData.email
                }
                onChange={
                  handleChange
                }
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="customer-password">
              Password
            </label>

            <div className="input-with-icon password-input">
              <LockKeyhole
                size={19}
              />

              <input
                id="customer-password"
                name="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                value={
                  formData.password
                }
                onChange={
                  handleChange
                }
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(
                    (current) =>
                      !current
                  )
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="auth-error">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit-button"
            disabled={
              isSubmitting
            }
          >
            <LogIn size={19} />

            {isSubmitting
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        <p className="auth-footer-text">
          New to HikBasket?{" "}
          <Link to="/register">
            Create account
          </Link>
        </p>
      </section>
    </main>
  );
}

export default UserLogin;