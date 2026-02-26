import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Oval } from "react-loader-spinner";

import { formatCurrency } from "../utils/formatters";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loadingCart, setLoadingCart] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset
  } = useForm({
    mode: "onBlur"
  })
  
  const getCart = async() => {
    setLoadingCart(true);
    try {
      const res = await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
      setCart(res.data.data);
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      console.error("取得購物車失敗", errMsg);
    } finally {
      setLoadingCart(false);
    }
  }

  const updateQty = async (cartItem, delta) => {
    const { id: cartId, product: {id: productId}, qty} = cartItem;
    const data = {
      product_id: productId,
      qty: qty + delta > 0 ? qty + delta : 1,
    };
    
    try {
      await axios.put(`${API_BASE}/api/${API_PATH}/cart/${cartId}`, { data });
      getCart();
    } catch (error) {
      console.error("新增產品數量失敗", error?.response?.data?.message);
    }
  };

  const deleteCart = async (cartId) => {
    try {
      await axios.delete(`${API_BASE}/api/${API_PATH}/cart/${cartId}`);
      alert("已成功刪除購物車商品！");
      getCart();
    } catch (error) {
      console.error("刪除購物車商品失敗", error?.response?.data?.message);
    }
  }

  const deleteCartAll = async () => {
    try {
      await axios.delete(`${API_BASE}/api/${API_PATH}/carts`);
      alert("已成功清空所有購物車商品！");
      getCart();
    } catch (error) {
      console.error("清空所有購物車商品失敗", error?.response?.data?.message);
    }
  };

  const submitOrder = async (data) => {
    const { email, name, tel, address, message } = data;
    const orderData = {
      data: {
        user: {
          name,
          email,
          tel,
          address,
        },
        message,
      },
    };

    try {
      const res = await axios.post(
        `${API_BASE}/api/${API_PATH}/order`,
        orderData,
      );

      alert(res?.data?.message);
      reset();
      getCart();
    } catch (error) {
      alert('送出訂單失敗');
      console.error('送出訂單失敗', error?.response?.data?.message);
    }
  }
  
  useEffect(() => {
    (async() => {
      getCart();
    })()
  }, [])

  return (
    <div className="container">
      <div className="d-flex justify-content-between">
        <h2>購物車列表</h2>
        <div>
          <Link to="/products" type="button" className="btn btn-secondary me-2">
            返回列表
          </Link>
          <button
            type="button"
            className={`btn btn-danger ${cart?.carts?.length === 0 && 'd-none'}`}
            onClick={() => deleteCartAll()}
          >
            清空購物車
          </button>
        </div>
      </div>
      <table className="table align-middle">
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">品名</th>
            <th scope="col">數量/單位</th>
            <th scope="col">小計</th>
          </tr>
        </thead>
        <tbody>
          {loadingCart ? (
            <tr>
              <td colSpan={4} className="py-5">
                <Oval
                  visible={true}
                  height="160"
                  width="160"
                  color="#0d6efd"
                  secondaryColor="#cff4fc"
                  ariaLabel="oval-loading"
                  wrapperClass="d-flex justify-content-center align-items-center"
                  strokeWidth="10"
                />
              </td>
            </tr>
          ) : cart?.carts?.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className="fs-3 text-center text-success border-bottom-0"
              >
                購物車目前沒有商品，趕緊去選購吧！
              </td>
            </tr>
          ) : (
            cart?.carts?.map((cartItem) => (
              <tr key={cartItem.id}>
                <th scope="row">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => deleteCart(cartItem.id)}
                  >
                    刪除
                  </button>
                </th>
                <td>{cartItem.product.title}</td>
                <td>
                  <div className="input-group w-50">
                    <button
                      className="btn btn-light p-1 border border-light-subtle"
                      type="button"
                      id="button-increaseQty"
                      onClick={() => updateQty(cartItem, 1)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        className="bi bi-plus"
                        viewBox="0 0 16 16"
                      >
                        <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4" />
                      </svg>
                    </button>
                    <button
                      className="btn btn-light p-1 border border-light-subtle"
                      type="button"
                      id="button-decreaseQty"
                      onClick={() => updateQty(cartItem, -1)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        className="bi bi-dash"
                        viewBox="0 0 16 16"
                      >
                        <path d="M4 8a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7A.5.5 0 0 1 4 8" />
                      </svg>
                    </button>
                    <input
                      type="text"
                      className="form-control bg-white"
                      aria-label="商品數量"
                      aria-describedby="product-unit"
                      value={cartItem.qty}
                      disabled
                    />
                    <span className="input-group-text" id="product-unit">
                      {cartItem.product.unit}
                    </span>
                  </div>
                </td>
                <td>{`NT${formatCurrency(cartItem.final_total)}`}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr>
            <td className="text-end" colSpan={3}>
              總計
            </td>
            <td>{`NT${formatCurrency(cart.final_total)}`}</td>
          </tr>
        </tfoot>
      </table>
      <div className="row justify-content-center my-5">
        <form
          className="col-md-6 d-flex flex-column gap-3"
          onSubmit={handleSubmit(submitOrder)}
        >
          <h2 className="text-center">結帳表單</h2>
          <div>
            <label htmlFor="name" className="form-label">
              收件人姓名
            </label>
            <input
              id="name"
              type="text"
              className={`form-control ${errors.name && 'is-invalid'}`}
              placeholder="請輸入姓名"
              {...register('name', {
                required: '姓名不得留空',
                minLength: {
                  value: 2,
                  message: '姓名至少兩個字以上',
                },
              })}
            />
            {errors.name && (
              <div className="text-danger">{errors.name.message}</div>
            )}
          </div>
          <div>
            <label htmlFor="email" className="form-label">
              收件人電子信箱
            </label>
            <input
              id="email"
              type="email"
              className={`form-control ${errors.email && 'is-invalid'}`}
              placeholder="請輸入 Email"
              {...register('email', {
                required: '電子信箱不得留空',
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: '電子信箱格式不正確',
                },
              })}
            />
            {errors.email && (
              <div className="text-danger">{errors.email.message}</div>
            )}
          </div>
          <div>
            <label htmlFor="tel" className="form-label">
              收件人電話
            </label>
            <input
              id="tel"
              type="tel"
              className={`form-control ${errors.tel && 'is-invalid'}`}
              placeholder="請輸入電話"
              {...register('tel', {
                required: '電話不得留空',
                minLength: {
                  value: 8,
                  message: '電話至少輸入 8 碼',
                },
                pattern: {
                  value: /^\d+$/,
                  message: '電話僅能輸入數字',
                },
              })}
            />
            {errors.tel && (
              <div className="text-danger">{errors.tel.message}</div>
            )}
          </div>
          <div>
            <label htmlFor="address" className="form-label">
              收件人地址
            </label>
            <input
              id="address"
              type="text"
              className={`form-control ${errors.address && 'is-invalid'}`}
              placeholder="請輸入地址"
              {...register('address', {
                required: '地址不得留空',
              })}
            />
            {errors.address && (
              <div className="text-danger">{errors.address.message}</div>
            )}
          </div>
          <div>
            <label htmlFor="message" className="form-label">
              留言
            </label>
            <textarea
              id="message"
              className="form-control"
              cols="30"
              rows="10"
              {...register('message')}
            ></textarea>
          </div>
          <div className="text-end">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={!isValid || cart.carts?.length === 0}
            >
              送出訂單
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Cart;
