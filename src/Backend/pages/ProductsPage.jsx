import axios from "axios";
import { useContext, useEffect, useRef, useState } from "react";
import * as bootstrap from 'bootstrap';
import ProductModal from "../components/ProductModal";
import Pagination from "../components/Pagination";
import { AuthContext } from "../../Context/AuthContext";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

const INITIAL_TEMPLATE_DATA = {
  id: '',
  title: '',
  category: '',
  origin_price: '',
  price: '',
  unit: '',
  short_description: '',
  description: '',
  content: '',
  is_enabled: false,
  imageUrl: '',
  imagesUrl: [],
};

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [templateData, setTemplateData] = useState(INITIAL_TEMPLATE_DATA);
  const [modalType, setModalType] = useState(''); // create, edit, delete
  const [pagination, setPagination] = useState({});

  const productModalRef = useRef(null);

  const { isAuth } = useContext(AuthContext);

  const getProducts = async (page = 1) => {
    try {
      const res = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products?page=${page}`);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('取得產品失敗: ', error.response?.data?.message);
    }
  };

  const openModal = (type, product) => {
    setModalType(type);
    setTemplateData({
      ...INITIAL_TEMPLATE_DATA,
      ...product,
    });

    productModalRef.current.show();
  };

  useEffect(() => {
    if (!isAuth) return;
    
    (async () => {
      await getProducts();
    })();
  }, [isAuth]);

  useEffect(() => {
    const { Modal } = bootstrap;

    productModalRef.current = new Modal('#productModal', {
      keyboard: false,
    });

    document
      .getElementById('productModal')
      .addEventListener('hide.bs.modal', () => {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });
  }, []);

  return (
    <>
      <div>
        <div className="container">
          <div className="text-end mt-4">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => openModal('create', INITIAL_TEMPLATE_DATA)}
            >
              建立新的產品
            </button>
          </div>
          <table className="table mt-4">
            <thead>
              <tr>
                <th width="120">分類</th>
                <th>產品名稱</th>
                <th width="120">原價</th>
                <th width="120">售價</th>
                <th width="100">是否啟用</th>
                <th width="120">編輯</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.category}</td>
                  <td>{product.title}</td>
                  <td>{product.origin_price}</td>
                  <td>{product.price}</td>
                  <td>
                    <span className={product.is_enabled ? 'text-success' : ''}>
                      {product.is_enabled ? '啟用' : '未啟用'}
                    </span>
                  </td>
                  <td>
                    <div className="btn-group">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => openModal('edit', product)}
                      >
                        編輯
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => {
                          openModal('delete', product)
                        }}
                      >
                        刪除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ProductModal 
            productModalRef={productModalRef}
            templateData={templateData}
            modalType={modalType}
            getProducts={getProducts}
            pagination={pagination}
          />

          <Pagination pagination={pagination} changePage={getProducts}/>
        </div>
      </div>
    </>
  );
}

export default ProductsPage