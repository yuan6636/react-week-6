import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

import DeleteProductModal from './DeleteProductModal';

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function ProductModal({ productModalRef, templateData, modalType, getProducts, pagination }) {

  const [tempData, setTempData] = useState(templateData);
  const uploadImageRef = useRef(null);

  useEffect(() => {
    setTempData(templateData);
  }, [templateData])

  const closeModal = () => {
    productModalRef.current.hide();
  };

  const handleModalInputChange = (e) => {
    const {name, value, type, checked} = e.target;

    setTempData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleImageChange = (index, value) => {
    setTempData(prevData => {
      const newImagesUrl = [...prevData.imagesUrl];
      newImagesUrl[index] = value;

      // 當輸入最後一張副圖時，自動新增一個空白輸入欄
      if (
        value !== '' &&
        index === newImagesUrl.length - 1 &&
        newImagesUrl.length < 5
      ) {
        newImagesUrl.push('');
      }

      // 當清空輸入欄後，自動刪除最後一個輸入欄
      if (value === '' && index === newImagesUrl.length - 1) {
        newImagesUrl.pop();
      }

      return {
        ...prevData,
        imagesUrl: newImagesUrl
      }
    })
  }

  const handleAddImage = () => {
    setTempData(prevData => {
      // 當最後一張副圖有值且副圖數量 < 5 時，才能新增空白圖片
      if (prevData.imagesUrl[prevData.imagesUrl.length - 1] !== '' && prevData.imagesUrl.length < 5) {
        return {
          ...prevData,
          imagesUrl: [...prevData.imagesUrl, '']
        }
      }
      return prevData;
    })
  }

  const handleRemoveImage = () => {
    setTempData((prevData) => {
      const newImagesUrl = [...prevData.imagesUrl];

      newImagesUrl.pop();
      
      return {
        ...prevData,
        imagesUrl: newImagesUrl
      };
    });
  }

  const uploadImage = async (e) => {
    const url = `${API_BASE}/api/${API_PATH}/admin/upload`;

    const file = e.target.files?.[0];

    if (!file) return;

    // 清除上傳圖片的內容，避免切換不同按鈕時，modal 保留檔案內容
    uploadImageRef.current.value = "";

    try {
      const formData = new FormData();
      formData.append('file-to-upload', file)

      const res = await axios.post(url, formData);
      setTempData((prevData) => ({
        ...prevData,
        imageUrl: res.data.imageUrl,
      }));
    } catch (error) {
      console.error('上傳圖片失敗:', error.response?.data?.message);
    }
  }

  const updateProduct = async () => {
    let url;
    let method;

    if (modalType === 'create') {
      url = `${API_BASE}/api/${API_PATH}/admin/product`;
      method = 'post';
    } else if (modalType === 'edit') {
      url = `${API_BASE}/api/${API_PATH}/admin/product/${tempData.id}`;
      method = 'put';
    }

    const productData = {
      data: {
        ...tempData,
        origin_price: Number(tempData.origin_price),
        price: Number(tempData.price),
        is_enabled: tempData.is_enabled ? 1 : 0,
        imagesUrl: tempData.imagesUrl.filter(url => url && url.trim() !== '')
      }
    };
    const msg = modalType === 'create' ? '新增' : '更新';

    try {

      await axios[method](url, productData);

      alert(`產品已成功${msg}!`);
      closeModal();
      getProducts(pagination.current_page);
    } catch (error) {

      const errorMap = {
        title: '標題',
        category: '分類',
        unit: '單位',
      };

      const errorMsg = error.response?.data?.message || error.message;

      // 格式化錯誤訊息
      if (errorMsg.length >= 1) {
        const formatErrorMsg = errorMsg.map(msg => {
          const match = msg.match(/^(\w+)\s屬性/); 

          if (!match) return msg;

          const key = match[1];
          const label = errorMap[key];

          return msg.replace(`${key} 屬性`, label)
        })

        alert(`產品${msg}失敗: \n${formatErrorMsg.join('\n')}`);
        return;
      }

      alert(`產品${msg}失敗: \n${errorMsg}`);
      console.error(`產品${msg}失敗: ${errorMsg}`);
    }
  }

  return (
    <div
      id="productModal"
      className="modal fade"
      tabIndex="-1"
      aria-labelledby="productModalLabel"
      aria-hidden="true"
      ref={productModalRef}
    >
      <div className="modal-dialog modal-xl">
        {modalType === 'delete' ? (
          <DeleteProductModal
            product={tempData}
            closeModal={closeModal}
            getProducts={getProducts}
          />
        ) : (
          <div className="modal-content border-0">
            <div className="modal-header bg-dark text-white">
              <h5 id="productModalLabel" className="modal-title">
                <span>{`${modalType === 'create' ? '新增' : '編輯'}產品`}</span>
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              <div className="row">
                <div className="col-sm-4">
                  <div className="mb-2">
                    <div className="mb-3">
                      <label htmlFor="file-to-upload" className="form-label">
                        上傳圖片
                      </label>
                      <input
                        ref={uploadImageRef}
                        className="form-control"
                        type="file"
                        id="file-to-upload"
                        name="file-to-upload"
                        accept=".jpg, .jpeg, .png"
                        onChange={uploadImage}
                      />
                    </div>
                    <p className="mb-2">or</p>
                    <div className="mb-3">
                      <label htmlFor="mainImageUrl" className="form-label">
                        輸入圖片網址
                      </label>
                      <input
                        id="mainImageUrl"
                        type="text"
                        className="form-control"
                        placeholder="請輸入圖片連結"
                        name="imageUrl"
                        value={tempData.imageUrl}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                    </div>
                    {tempData.imageUrl && (
                      <img
                        className="img-fluid"
                        src={tempData.imageUrl}
                        alt={`${tempData.title}圖片`}
                      />
                    )}
                  </div>
                  {tempData.imagesUrl.map((url, index) => (
                    <div className="mb-2" key={index}>
                      <div className="mb-3">
                        <label
                          htmlFor={`subImageUrl-${index}`}
                          className="form-label"
                        >
                          輸入圖片網址
                        </label>
                        <input
                          id={`subImageUrl-${index}`}
                          type="text"
                          className="form-control"
                          placeholder="請輸入圖片連結"
                          value={url}
                          onChange={(e) =>
                            handleImageChange(index, e.target.value)
                          }
                        />
                      </div>
                      {url && (
                        <img
                          className="img-fluid"
                          src={url}
                          alt={`副圖-${index}`}
                        />
                      )}
                    </div>
                  ))}
                  <div>
                    <button
                      type="button"
                      className={`btn ${tempData.imagesUrl.length >= 5 ? 'btn-outline-secondary disabled' : 'btn-outline-primary'} btn-sm d-block w-100`}
                      onClick={(e) => handleAddImage(e)}
                    >
                      新增圖片
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      className={`btn ${!tempData.imagesUrl.length ? 'btn-outline-secondary disabled' : 'btn-outline-danger'} btn-sm d-block w-100`}
                      onClick={(e) => handleRemoveImage(e)}
                    >
                      刪除圖片
                    </button>
                  </div>
                </div>
                <div className="col-sm-8">
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label">
                      標題
                    </label>
                    <input
                      id="title"
                      type="text"
                      className="form-control"
                      placeholder="請輸入標題"
                      name="title"
                      value={tempData.title}
                      onChange={(e) => handleModalInputChange(e)}
                    />
                  </div>

                  <div className="row">
                    <div className="mb-3 col-md-6">
                      <label htmlFor="category" className="form-label">
                        分類
                      </label>
                      <input
                        id="category"
                        type="text"
                        className="form-control"
                        placeholder="請輸入分類"
                        name="category"
                        value={tempData.category}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                    </div>
                    <div className="mb-3 col-md-6">
                      <label htmlFor="unit" className="form-label">
                        單位
                      </label>
                      <input
                        id="unit"
                        type="text"
                        className="form-control"
                        placeholder="請輸入單位"
                        name="unit"
                        value={tempData.unit}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="mb-3 col-md-6">
                      <label htmlFor="origin_price" className="form-label">
                        原價
                      </label>
                      <input
                        id="origin_price"
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="請輸入原價"
                        name="origin_price"
                        value={tempData.origin_price}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                    </div>
                    <div className="mb-3 col-md-6">
                      <label htmlFor="price" className="form-label">
                        售價
                      </label>
                      <input
                        id="price"
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="請輸入售價"
                        name="price"
                        value={tempData.price}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                    </div>
                  </div>
                  <hr />

                  <div className="mb-3">
                    <label htmlFor="short_description" className="form-label">
                      產品特色
                    </label>
                    <textarea
                      id="short_description"
                      className="form-control"
                      placeholder="請輸入產品特色"
                      name="short_description"
                      value={tempData.short_description}
                      onChange={(e) => handleModalInputChange(e)}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label">
                      產品描述
                    </label>
                    <textarea
                      id="description"
                      className="form-control"
                      placeholder="請輸入產品描述"
                      name="description"
                      value={tempData.description}
                      onChange={(e) => handleModalInputChange(e)}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="content" className="form-label">
                      說明內容
                    </label>
                    <textarea
                      id="content"
                      className="form-control"
                      placeholder="請輸入說明內容"
                      name="content"
                      value={tempData.content}
                      onChange={(e) => handleModalInputChange(e)}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        id="is_enabled"
                        name="is_enabled"
                        className="form-check-input"
                        type="checkbox"
                        checked={tempData.is_enabled}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                      <label className="form-check-label" htmlFor="is_enabled">
                        是否啟用
                      </label>
                    </div>
                  </div>
                </div>
              </div>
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
                className="btn btn-primary"
                onClick={() => updateProduct()}
              >
                確認
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductModal;
