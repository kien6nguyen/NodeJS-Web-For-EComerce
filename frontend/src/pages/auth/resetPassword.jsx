import React, { useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import api from "../../utils/axiosInstance";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "primereact/card";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Message } from "primereact/message";

function ResetPassword() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError("Link reset không hợp lệ hoặc hết hạn");
      return;
    }
    try {
      const res = await api.post("/resetPassword", { token, newPassword });
      if (res.data.error) {
        setError(res.data.error);
        setMessage("");
      } else {
        setMessage(res.data.message || "Đổi mật khẩu thành công!");
        setError("");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Lỗi kết nối server!");
      setMessage("");
    }
  };

  return (
    <>
      <Header />
      <div className="flex justify-content-center align-items-center" style={{ minHeight: "80vh" }}>
        <Card title="Đặt lại mật khẩu" className="w-full md:w-4 p-3">
          {error && <Message severity="error" text={error} className="mb-3" />}
          {message && <Message severity="success" text={message} className="mb-3" />}
          <form onSubmit={handleSubmit} className="flex flex-column gap-3">
            <Password value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Mật khẩu mới" feedback toggleMask className="w-full" inputClassName="w-full" required />
            <Button type="submit" label="Đổi mật khẩu" severity="primary" className="w-full" />
          </form>
          <div className="text-center mt-3">
            <p>Quay lại <Link to="/login" className="text-primary">Đăng nhập</Link></p>
          </div>
        </Card>
      </div>
      <Footer />
    </>
  );
}
export default ResetPassword;
