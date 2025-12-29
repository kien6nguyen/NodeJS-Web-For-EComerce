import React, { useState, useEffect } from "react"; // - Thêm useEffect
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Checkbox } from "primereact/checkbox";

function Login() {
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const navigate = useNavigate();

  // --- PHẦN THÊM MỚI: Xử lý Login Google ---
  useEffect(() => {
    // 1. Lấy token từ URL (do Backend gửi về dạng /login?token=xyz...)
    const queryParams = new URLSearchParams(window.location.search);
    const token = queryParams.get("token");

    if (token) {
      // 2. Lưu token vào localStorage
      localStorage.setItem("token", token);
      
      // 3. Xóa token trên thanh địa chỉ để nhìn cho đẹp (tùy chọn)
      window.history.replaceState({}, document.title, "/");

      // 4. Chuyển thẳng về trang chủ
      navigate("/");
    }
  }, [navigate]);
  // ------------------------------------------

  // Regex kiểm tra email
  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    console.log("👉 Submit chạy");
    setError("");
    setEmailError("");
    setPasswordError("");

    let valid = true;

    // Kiểm tra email
    if (!email.trim()) {
      setEmailError("Vui lòng nhập email");
      valid = false;
    } else if (!validateEmail(email)) {
      setEmailError("Email không hợp lệ");
      valid = false;
    }

    // Kiểm tra mật khẩu
    if (!password.trim()) {
      setPasswordError("Vui lòng nhập mật khẩu");
      valid = false;
    }

    if (!valid) return;

    try {
      const res = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data && data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/");
      } else {
        setError("Sai tên đăng nhập hoặc mật khẩu");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Sai tên đăng nhập hoặc mật khẩu");
    }
  };

  const handleGoogleLogin = () => {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
    // Đảm bảo URL này khớp với route trong server.js
    window.location.href = `${apiUrl}/api/auth/google`; 
  };

  return (
    <>
      <Header />
      <div
        className="flex justify-content-center align-items-center"
        style={{ minHeight: "80vh", background: "#e4e0e0ff" }}
      >
        <Card
          className="w-full md:w-4 p-4"
          style={{
            borderRadius: "12px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            paddingTop: "1.5rem",
            paddingBottom: "2rem",
          }}
        >
          <h2 className="text-center text-900 mb-4 font-bold">ĐĂNG NHẬP</h2>
          {error && <Message severity="error" text={error} className="mb-3" />}

          <div className="flex flex-column gap-3">
            {/* Email */}
            <div className="flex flex-column" style={{ marginBottom: "0.5rem" }}>
              <InputText
                id="email"
                value={email}
                onChange={(e) => {
                  const value = e.target.value;
                  setEmail(value);

                  if (!value.trim()) {
                    setEmailError("Vui lòng nhập email");
                  } else if (!validateEmail(value)) {
                    setEmailError("Email không hợp lệ");
                  } else {
                    setEmailError("");
                  }
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleSubmit();
                  }
                }}
                placeholder="Email"
                className={`w-full ${emailError ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />
              {emailError && (
                <small className="p-error" style={{ marginTop: "0.25rem", fontSize: "0.85rem" }}>
                  {emailError}
                </small>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-column mb-3">
              <InputText
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (!e.target.value.trim()) {
                    setPasswordError("Vui lòng nhập mật khẩu");
                  } else {
                    setPasswordError("");
                  }
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleSubmit();
                  }
                }}
                placeholder="Mật khẩu"
                className={`w-full ${passwordError ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />

              {passwordError && (
                <small className="p-error" style={{ marginTop: "0.25rem", fontSize: "0.85rem" }}>
                  {passwordError}
                </small>
              )}

              <div className="flex justify-content-between mt-2">
                <div className="flex align-items-center">
                  <Checkbox
                    id="showPassword"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.checked)}
                    style={{ marginRight: "0.5rem" }}
                  />
                  <label htmlFor="showPassword" className="text-900" style={{ fontSize: "0.9rem" }}>
                    Hiện mật khẩu
                  </label>
                </div>
                <Link to="/forgotPassword" className="text-900 font-semibold hover:text-red-600" style={{ fontSize: "0.9rem" }}>
                  Quên mật khẩu?
                </Link>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              label="ĐĂNG NHẬP"
              className="w-full"
              style={{
                background: "#00aaff",
                border: "none",
                fontWeight: "bold",
                letterSpacing: "1px",
                height: "44px",
              }}
            />
          </div>

          <div className="flex-grow"></div>

          <div className="text-center mt-4">
            <p>
              Bạn chưa có tài khoản?{" "}
              <Link to="/register" className="font-bold text-900 hover:text-red-600">
                Đăng ký
              </Link>
            </p>
          </div>

          <div className="text-center mt-4">
            <p>Hoặc</p>
          </div>
          <div className="text-center mt-2">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="text-900 font-semibold hover:text-red-600"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "none",
                display: "block",
                margin: "0 auto",
              }}
            >
              Đăng nhập với Google
            </button>
          </div>
        </Card>
      </div>
      <Footer />
    </>
  );
}

export default Login;