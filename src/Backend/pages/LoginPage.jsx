import { useState, useContext } from "react";
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { AuthContext } from '../../Context/AuthContext';

const API_BASE = import.meta.env.VITE_API_BASE;

function LoginPage() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const { onLoginSuccess, onLoginError } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${API_BASE}/admin/signin`, formData);
      const { token, expired } = res.data;

      document.cookie = `access_token=${token}; expires=${new Date(expired)};`;
      axios.defaults.headers.common['Authorization'] = token;

      onLoginSuccess();
      navigate('/admin/products', { replace: true });
    } catch (error) {
      onLoginError();
      alert('登入失敗: ' + error.response?.data?.message);
    }
  };

  return (
    <>
      <div className="container login text-center">
        <div className="row justify-content-center">
          <h1 className="h3 mb-3 font-weight-normal">請先登入</h1>
          <div className="col-10">
            <form id="form" className="form-signin" onSubmit={handleSubmit}>
              <div className="form-floating mb-3">
                <input
                  type="email"
                  className="form-control"
                  id="username"
                  placeholder="name@example.com"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  autoFocus
                />
                <label htmlFor="username">Email address</label>
              </div>
              <div className="form-floating">
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  placeholder="Password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="password">Password</label>
              </div>
              <button
                className="btn btn-lg btn-primary w-100 mt-3"
                type="submit"
              >
                登入
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginPage