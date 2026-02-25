function Pagination({ pagination, changePage }) {
  const handleChangePage = (e, page) => {
    e.preventDefault();
    changePage(page);
  };

  return (
    <nav aria-label="Page navigation">
      <ul className="pagination justify-content-center">
        <li
          className={`page-item  ${!pagination.has_pre && 'disabled'}`}
          onClick={(e) => handleChangePage(e, pagination.current_page - 1)}
        >
          <a className="page-link" href="#" aria-label="Previous">
            <span aria-hidden="true">&laquo;</span>
          </a>
        </li>
        {Array.from({ length: pagination.total_pages }, (_, i) => (
          <li className={`page-item ${i + 1 === pagination.current_page && 'active'}`} key={`${i}_page`}>
            <a
              className="page-link"
              href="#"
              onClick={(e) => handleChangePage(e, i + 1)}
            >
              {i + 1}
            </a>
          </li>
        ))}
        <li
          className={`page-item ${!pagination.has_next && 'disabled'}`}
          onClick={(e) => handleChangePage(e, pagination.current_page + 1)}
        >
          <a className="page-link" href="#" aria-label="Next">
            <span aria-hidden="true">&raquo;</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination