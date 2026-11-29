function Header() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="top-header">
      <div>
        <h2>Dashboard</h2>
        <p>{today}</p>
      </div>

      <div className="header-user">
        <div className="user-avatar">N</div>

        <div>
          <strong>Nicholas</strong>
          <p>Owner</p>
        </div>
      </div>
    </header>
  );
}

export default Header;