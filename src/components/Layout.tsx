import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark">BT</span>
            <span>
              <strong>BaiTap.vn</strong>
              <small>Học 1.324 bài tập gym</small>
            </span>
          </Link>
          <nav className="site-nav">
            <NavLink to="/" end>
              Trang chủ
            </NavLink>
            <NavLink to="/bai-tap">Danh sách</NavLink>
            <NavLink to="/tien-do">Tiến độ</NavLink>
          </nav>
        </div>
      </header>
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>
            Dữ liệu từ{' '}
            <a href="https://github.com/truongdinh018/exercises-dataset" target="_blank" rel="noreferrer">
              exercises-dataset
            </a>
          </p>
          <p>
            Media ©{' '}
            <a href="https://gymvisual.com/" target="_blank" rel="noreferrer">
              Gym visual
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
