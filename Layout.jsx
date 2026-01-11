import React from 'react';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="app-layout">
      <main className="app-content">
        {children}
      </main>
      <footer className="app-footer">
        <p>Developed by AMAR script</p>
      </footer>
    </div>
  );
};

export default Layout;
