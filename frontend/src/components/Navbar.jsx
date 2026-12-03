import React from 'react';

function Navbar({ currentUser, onLogout }) {
  if (!currentUser) return null;

  return (
    <nav className="navbar" id="navbar">
      <div className="logo">
        <span className="logo-icon">{'{'}{'}'}</span> IT Mentor
      </div>
      <div className="nav-links" id="navLinks">
        <a href={`${import.meta.env.BASE_URL}allure-report/`}>Отчёт об автотестах</a>
        <a href="https://github.com/RReval102/it-mentor-platform2/actions" target="_blank" rel="noopener">Запуски CI</a>
      </div>
      <div className="user-profile">
        <span className="role-badge" id="userRoleBadge">
          {currentUser.role === 'student' ? 'Студент' : 'Ментор'}
        </span>
        <span className="user-name" id="userNameDisplay">{currentUser.name}</span>
        <button className="btn-text" onClick={onLogout}>Выйти</button>
      </div>
    </nav>
  );
}

export default Navbar;
