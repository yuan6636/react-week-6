import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function DeleteProductModal({ product, closeModal, getProducts }) {
  const deleteProduct = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/${API_PATH}/admin/product/${id}`);

      alert('產品已成功刪除!');
      closeModal();
      getProducts();
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      console.error('刪除產品失敗:', errMsg);
      alert('刪除產品失敗!');
    }
  };

  return (
    <div className="modal-content border-0">
      <div className="modal-header bg-danger text-white">
        <h5 id="productModalLabel" className="modal-title">
          <span>刪除產品</span>
        </h5>
        <button
          type="button"
          className="btn-close"
          data-bs-dismiss="modal"
          aria-label="Close"
        ></button>
      </div>
      <div className="modal-body mt-3">
        <p className="fs-4">
          確定要刪除
          <span className="text-danger">{product.title}</span>
          嗎？
        </p>
      </div>
      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-outline-secondary"
          data-bs-dismiss="modal"
          onClick={() => closeModal()}
        >
          取消
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => deleteProduct(product.id)}
        >
          刪除
        </button>
      </div>
    </div>
  );
}

export default DeleteProductModal;
