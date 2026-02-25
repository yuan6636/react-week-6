import { useEffect, useState } from "react";
import axios from 'axios';
import { AuthContext } from "./AuthContext";

const API_BASE = import.meta.env.VITE_API_BASE;

export default function AuthProvider({ children }) {
  const [isAuth, setIsAuth] = useState(false);

  const onLoginSuccess = () => {
    setIsAuth(true);
  };

  const onLoginError = () => {
    setIsAuth(false);
  };

  useEffect(() => {
    const token = document.cookie
      .split('; ')
      .find((row) => row.startsWith('access_token='))
      ?.split('=')[1];

    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAuth(false);
      return;
    }

    axios.defaults.headers.common['Authorization'] = token;

    const checkAdmin = async () => {
      try {
        // 確定 Token 是否有效
        await axios.post(`${API_BASE}/api/user/check`);

        setIsAuth(true);
      } catch (error) {
        setIsAuth(false);
        console.error('Token 無效或過期:', error.response?.data?.message);
      }
    };

    checkAdmin();
  }, []);

  return (
    <AuthContext.Provider value={{ isAuth, onLoginSuccess, onLoginError}}>
      { children }
    </AuthContext.Provider>
  )
}