import React from 'react';
import Sidebar from './Sidebar';
import { useUI } from '../context/UIContext';

const Layout = ({ children, voiceDock, summaryModal, folderModal, toastBar }) => {
  const { sidebarOpen } = useUI();

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className={`sidebar-container ${sidebarOpen ? '' : 'collapsed'}`}>
        <Sidebar />
      </aside>

      {/* Main Chat Area */}
      <div className="main-viewport">
        {children}
        {/* Fixed floating dock */}
        <div className="dock-anchor">
          {voiceDock}
        </div>
      </div>

      {/* Portals */}
      {summaryModal}
      {folderModal}
      {toastBar}
    </div>
  );
};

export default Layout;
