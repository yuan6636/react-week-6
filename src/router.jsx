import { createHashRouter } from "react-router-dom";
import FrontendLayout from "./Front/layout/FrontendLayout";
import Home from "./Front/pages/Home";
import Products from "./Front/pages/Products";
import SingleProduct from "./Front/pages/SingleProduct";
import Cart from "./Front/pages/Cart";
import NotFound from "./Front/pages/NotFound";
import LoginPage from "./Backend/pages/LoginPage";
import ProductsPage from "./Backend/pages/ProductsPage";
import AuthProvider from "./Context/AuthProvider";

export const router = createHashRouter([
  {
    path: '/',
    element: <FrontendLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: '/products',
        element: <Products />,
      },
      {
        path: '/product/:id',
        element: <SingleProduct />,
      },
      {
        path: '/cart',
        element: <Cart />,
      },
      {
        path: '/admin/login',
        element: (
          <AuthProvider>
            <LoginPage />
          </AuthProvider>
        ),
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
  {
    path: '/admin/products',
    element: (
      <AuthProvider>
        <ProductsPage />
      </AuthProvider>
    ),
  },
]);