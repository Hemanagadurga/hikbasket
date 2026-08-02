import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserPlus,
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

function UserRegister() {
  const navigate = useNavigate();

  const { loginUser } =
    useUserAuth();

  const [formData, setFormData] =
    useState({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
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

    const name =
      formData.name.trim();

    const email =
      formData.email
        .trim()
        .toLowerCase();

    const password =
      formData.password;

    if (
      !name ||
      !email ||
      !password
    ) {
      setErrorMessage(
        "Please fill in all required fields."
      );

      return;
    }

    if (
      password.length < 8
    ) {
      setErrorMessage(
        "Password must contain at least 8 characters."
      );

      return;
    }

    if (
      password !==
      formData.confirmPassword
    ) {
      setErrorMessage(
        "Passwords do not match."
      );

      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const response =
        await api.post(
          "/users/auth/register",
          {
            name,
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
        "User registration failed:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to create account."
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
            <UserPlus size={28} />
          </div>

          <p className="section-label">
            Customer account
          </p>

          <h1>
            Create your account
          </h1>

          <p>
            Register to save your
            preferences and access
            your profile.
          </p>
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label htmlFor="user-name">
              Name
            </label>

            <input
              id="user-name"
              name="name"
              type="text"
              value={
                formData.name
              }
              onChange={
                handleChange
              }
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="user-email">
              Email address
            </label>

            <div className="input-with-icon">
              <Mail size={19} />

              <input
                id="user-email"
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
            <label htmlFor="user-password">
              Password
            </label>

            <div className="input-with-icon password-input">
              <LockKeyhole
                size={19}
              />

              <input
                id="user-password"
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
                placeholder="Minimum 8 characters"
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

          <div className="form-group">
            <label htmlFor="confirm-password">
              Confirm Password
            </label>

            <input
              id="confirm-password"
              name="confirmPassword"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={
                formData.confirmPassword
              }
              onChange={
                handleChange
              }
              placeholder="Enter password again"
              required
            />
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
            <UserPlus size={19} />

            {isSubmitting
              ? "Creating account..."
              : "Create Account"}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account?{" "}
          <Link to="/login">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}

export default UserRegister;