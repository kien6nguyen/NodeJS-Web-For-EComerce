import React, { useState, useEffect } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import api from "../../utils/axiosInstance";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";

function Register() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullname: "",
    province: "",
    district: "",
    ward: "",
    addressDetail: "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();

  // Data cho địa chỉ
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  // ✅ Lấy danh sách tỉnh (API công khai Việt Nam)
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const res = await fetch("https://provinces.open-api.vn/api/p/");
        const data = await res.json();
        setProvinces(
          data.map((p) => ({
            name: p.name,
            code: p.code,
          }))
        );
      } catch (err) {
        console.error("Lỗi load provinces:", err);
      }
    };
    fetchProvinces();
  }, []);

  // ✅ Lấy danh sách huyện theo tỉnh
  useEffect(() => {
    if (form.province) {
      const fetchDistricts = async () => {
        try {
          const res = await fetch(`https://provinces.open-api.vn/api/p/${form.province}?depth=2`);
          const data = await res.json();
          setDistricts(
            data.districts.map((d) => ({
              name: d.name,
              code: d.code,
            }))
          );
          setWards([]);
          setForm((prev) => ({ ...prev, district: "", ward: "" }));
        } catch (err) {
          console.error("Lỗi load districts:", err);
        }
      };
      fetchDistricts();
    }
  }, [form.province]);

  // ✅ Lấy danh sách xã theo huyện
  useEffect(() => {
    if (form.district) {
      const fetchWards = async () => {
        try {
          const res = await fetch(`https://provinces.open-api.vn/api/d/${form.district}?depth=2`);
          const data = await res.json();
          setWards(
            data.wards.map((w) => ({
              name: w.name,
              code: w.code,
            }))
          );
          setForm((prev) => ({ ...prev, ward: "" }));
        } catch (err) {
          console.error("Lỗi load wards:", err);
        }
      };
      fetchWards();
    }
  }, [form.district]);


  // ✅ Validate email
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "email") {
      if (!validateEmail(value)) {
        setFieldErrors((prev) => ({ ...prev, email: "Email không hợp lệ" }));
      } else {
        setFieldErrors((prev) => {
          const { ...rest } = prev;         
          return rest;
        });
      }
    }
  };

  // ✅ Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    let errors = {};
    Object.keys(form).forEach((key) => {
      if (!form[key]) {
        errors[key] = "Trường này không được bỏ trống";
      }
    });

    if (form.email && !validateEmail(form.email)) {
      errors.email = "Email không hợp lệ";
    }

    if (form.password !== form.confirmPassword) {
      errors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const res = await api.post("/auth/register", form);
      if (res.data.success) {``
        setSuccess(res.data.message);
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(res.data.message || "Có lỗi xảy ra");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi server");
    }
  };

  return (
    <>
      <Header />
      <div
        className="flex justify-content-center align-items-center"
        style={{
          minHeight: "70vh",
          background: "#e4e0e0ff",
          paddingTop: "2rem",
          paddingBottom: "2rem",
        }}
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
          <h2 className="text-center text-900 mb-4 font-bold">ĐĂNG KÝ</h2>

          {error && <Message severity="error" text={error} className="mb-3" />}
          {success && (
            <Message severity="success" text={success} className="mb-3" />
          )}

          <form onSubmit={handleSubmit} className="flex flex-column gap-3">
            {/* Họ tên */}
            <div>
              <InputText
                name="fullname"
                value={form.fullname}
                onChange={handleChange}
                placeholder="Họ và tên"
                className={`w-full ${fieldErrors.fullname ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />
              {fieldErrors.fullname && (
                <small className="p-error">{fieldErrors.fullname}</small>
              )}
            </div>

            {/* Email */}
            <div>
              <InputText
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email"
                className={`w-full ${fieldErrors.email ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />
              {fieldErrors.email && (
                <small className="p-error">{fieldErrors.email}</small>
              )}
            </div>

            {/* Tỉnh */}
            <Dropdown
              value={form.province}
              options={provinces}
              optionLabel="name"
              optionValue="code"
              onChange={(e) => setForm({ ...form, province: e.value })}
              placeholder="Chọn Tỉnh/Thành phố"
              className={`w-full ${fieldErrors.province ? "p-invalid" : ""}`}
            />
            {fieldErrors.province && (
              <small className="p-error">{fieldErrors.province}</small>
            )}

            {/* Huyện */}
            <Dropdown
              value={form.district}
              options={districts}
              optionLabel="name"
              optionValue="code"
              onChange={(e) => setForm({ ...form, district: e.value })}
              placeholder="Chọn Quận/Huyện"
              className={`w-full ${fieldErrors.district ? "p-invalid" : ""}`}
              disabled={!form.province}
            />
            {fieldErrors.district && (
              <small className="p-error">{fieldErrors.district}</small>
            )}

            {/* Xã */}
            <Dropdown
              value={form.ward}
              options={wards}
              optionLabel="name"
              optionValue="code"
              onChange={(e) => setForm({ ...form, ward: e.value })}
              placeholder="Chọn Xã/Phường"
              className={`w-full ${fieldErrors.ward ? "p-invalid" : ""}`}
              disabled={!form.district}
            />
            {fieldErrors.ward && (
              <small className="p-error">{fieldErrors.ward}</small>
            )}

            {/* Số nhà */}
            <InputText
              name="addressDetail"
              value={form.addressDetail}
              onChange={handleChange}
              placeholder="Số nhà, đường..."
              className={`w-full ${fieldErrors.addressDetail ? "p-invalid" : ""}`}
              style={{ height: "44px" }}
            />
            {fieldErrors.addressDetail && (
              <small className="p-error">{fieldErrors.addressDetail}</small>
            )}

            {/* Mật khẩu */}
            <div>
              <InputText
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Mật khẩu"
                className={`w-full ${fieldErrors.password ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />
              {fieldErrors.password && (
                <small className="p-error">{fieldErrors.password}</small>
              )}
            </div>

            {/* Xác nhận mật khẩu */}
            <div>
              <InputText
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Xác nhận mật khẩu"
                className={`w-full ${fieldErrors.confirmPassword ? "p-invalid" : ""}`}
                style={{ height: "44px" }}
              />
              {fieldErrors.confirmPassword && (
                <small className="p-error">{fieldErrors.confirmPassword}</small>
              )}
            </div>

            {/* Hiện mật khẩu */}
            <div className="flex align-items-center mt-1">
              <Checkbox
                inputId="showPassword"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.checked)}
                style={{ marginRight: "0.5rem" }}
              />
              <label htmlFor="showPassword" className="text-900">
                Hiện mật khẩu
              </label>
            </div>

            <Button
              type="submit"
              label="ĐĂNG KÝ"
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
              Đã có tài khoản?{" "}
              <Link to="/login" className="font-bold text-900 hover:text-red-600">
                Đăng nhập
              </Link>
            </p>
          </div>

          <div className="text-center mt-4">
            <p>Hoặc</p>
          </div>
          <div className="text-center mt-2">
            <button
              type="button"
              onClick={() => {
                const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
                window.location.href = `${apiUrl}/api/auth/google`;
              }}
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
              Đăng ký với Google
            </button>
          </div>
        </Card>
      </div>
      <Footer />
    </>
  );
}

export default Register;
