import { useContext } from "react";
import { useNavigate } from 'react-router-dom';
import { useForm } from "react-hook-form";
import axios from "axios";
import { AuthContext } from '../../Context/AuthContext';

const API_BASE = import.meta.env.VITE_API_BASE;

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm()

  const { onLoginSuccess, onLoginError } = useContext(AuthContext);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const res = await axios.post(`${API_BASE}/admin/signin`, data);
      const { token, expired } = res.data;

      if (token) {
        // eslint-disable-next-line react-hooks/immutability
        document.cookie = `access_token=${token}; expires=${new Date(expired)};`;
        // eslint-disable-next-line react-hooks/immutability
        axios.defaults.headers.common['Authorization'] = token;
        onLoginSuccess();
        navigate('/admin/products', { replace: true });
      }

    } catch (error) {
      onLoginError();
      alert('登入失敗: ' + error.response?.data?.message);
    }
  };

  return (
    <>
      <div className="container text-center">
        <h1 className="h3 mb-3 font-weight-normal">請先登入</h1>
        <form
          id="form"
          className="form-signin"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="form-floating">
            <input
              type="email"
              className={`form-control ${errors.username && 'is-invalid'}`}
              id="username"
              placeholder="name@example.com"
              {...register('username', {
                required: '帳號是必填項目',
              })}
            />
            <label htmlFor="username">Email address</label>
          </div>
          {errors.username && (
            <div className="text-danger">{errors.username.message}</div>
          )}
          <div className="form-floating">
            <input
              type="password"
              className={`form-control ${errors.password && 'is-invalid'}`}
              id="password"
              placeholder="Password"
              {...register('password', {
                required: '密碼是必填項目',
              })}
            />
            <label htmlFor="password">Password</label>
          </div>
          {errors.password && (
            <div className="text-danger">{errors.password.message}</div>
          )}
          <button className="btn btn-lg btn-primary w-100" type="submit">
            登入
          </button>
        </form>
      </div>
    </>
  );
}

export default LoginPage