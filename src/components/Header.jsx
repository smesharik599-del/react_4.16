import { Link } from "react-router";

function Header({ token, user }) {
  return (
    <header className="app-header">
      <Link to="/" className="app-header__logo">
        RealWorld Blog
      </Link>

      <nav className="app-header__nav">
        <Link to="/" className="app-header__link">
          Articles
        </Link>

        {token ? (
          <>
            <Link to="/profile" className="app-header__link">
              Profile
            </Link>

            <Link to="/settings" className="app-header__link">
              Settings
            </Link>
            <Link to="/new-article" className="app-header__link">
              New Article
            </Link>
            {user && (
              <Link to="/profile" className="header-user">
                <span className="header-user__name">{user.username}</span>
              </Link>
            )}
          </>
        ) : (
          <>
            <Link to="/sign-up" className="app-header__link">
              Sign Up
            </Link>

            <Link to="/sign-in" className="app-header__link">
              Sign In
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
