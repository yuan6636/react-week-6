import { Outlet, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { Collapse } from "bootstrap";

const navItems = [
  { label: '首頁', path: '/' },
  { label: '產品列表', path: '/products' },
  { label: '購物車', path: '/cart' },
  { label: '後台登入', path: '/admin/login' },
];

const FrontendLayout = () => {
  const collapseRef = useRef(null);
  const collapseInstanceRef = useRef(null);

  // 首次渲染初始化 Collapse 工具
  useEffect(() => {
    collapseInstanceRef.current = new Collapse(collapseRef.current, { toggle: false});
  }, [])

  const toggleNavbar = () => {
    collapseInstanceRef.current?.toggle();
  }

  const closeNavbar = () => {
    collapseInstanceRef.current?.hide();
  }

  return (
    <div className="d-flex flex-column vh-100">
      <header>
        <nav className="navbar navbar-expand-lg bg-info-subtle">
          <div className="container-fluid">
            <a className="navbar-brand" href="#">
              Soft Night
            </a>
            <button
              className="navbar-toggler"
              type="button"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
              onClick={() => toggleNavbar()}
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div
              className={`collapse navbar-collapse`}
              id="navbarSupportedContent"
              ref={collapseRef}
            >
              <ul className="navbar-nav me-auto mb-2 mb-lg-0 text-dark">
                {navItems.map((item, index) => (
                  <li className="nav-item" key={index}>
                    <Link
                      className="nav-link"
                      to={item.path}
                      onClick={() => closeNavbar()}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </nav>
      </header>
      <main className="py-3">
        <Outlet />
      </main>
      <footer className="mt-auto">
        <p className="py-3 bg-body-secondary text-center mb-0">
          &copy; 2026 Soft Night. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default FrontendLayout