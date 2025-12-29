import React, { useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import api from "../../utils/axiosInstance";
import { useNavigate, Link } from "react-router-dom";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Message } from "primereact/message";

function ForgotPassword() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const navigate = useNavigate();

  // Regex kiểm tra email
  const validateEmail = (email) => {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setEmailError("");

    if (!email.trim()) {
      setEmailError("Vui lòng nhập email");
      return;
    } else if (!validateEmail(email)) {
      setEmailError("Email không hợp lệ");
      return;
    }

    try {
      const res = await api.post("/forgotPassword", { email });
      if (res.data.error) {
        setError(res.data.error);
        setMessage("");
      } else {
        setMessage(
          res.data.message ||
            "Một link reset đã được gửi đến email của bạn."
        );
        setTimeout(() => {
          navigate("/login", { state: { email } });
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Lỗi kết nối server!");
      setMessage("");
    }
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
          <h2 className="text-center text-900 mb-4 font-bold">
            QUÊN MẬT KHẨU
          </h2>

          {error && <Message severity="error" text={error} className="mb-3" />}
          {message && (
            <Message severity="success" text={message} className="mb-3" />
          )}

          <form
            onSubmit={handleSubmit}
            className="flex flex-column gap-3"
          >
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
                placeholder="Email"
                className={`w-full ${emailError ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />
              {emailError && (
                <small
                  className="p-error"
                  style={{ marginTop: "0.25rem", fontSize: "0.85rem" }}
                >
                  {emailError}
                </small>
              )}
            </div>

            <Button
              type="submit"
              label="GỬI OTP"
              className="w-full"
              style={{
                background: "#00aaff",  
                border: "none",
                fontWeight: "bold",
                letterSpacing: "1px",
                height: "44px",
              }}
            />

          </form>

          <div className="text-center mt-4">
            <p>
              Quay lại{" "}
              <Link
                to="/login"
                className="font-bold text-900 hover:text-red-600"
              >
                Đăng nhập
              </Link>
            </p>
          </div>
        </Card>
      </div>
      <Footer />
    </>
  );
}

export default ForgotPassword;
