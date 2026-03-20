import React, { createContext, useContext, useState } from 'react';

const UIContext = createContext();
export const useUI = () => useContext(UIContext);

export const UIProvider = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  
  // Summary modal state
  const [summaryModal, setSummaryModal] = useState({
    isOpen: false,
    isLoading: false,
    chatId: null,
    data: null, // { title, summary }
    error: null
  });

  // Folder modal state
  const [folderModalOpen, setFolderModalOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  const openSummaryModal = (chatId) => {
    setSummaryModal({ isOpen: true, isLoading: true, chatId, data: null, error: null });
  };

  const setSummaryData = (data) => {
    setSummaryModal(prev => ({ ...prev, isLoading: false, data, error: null }));
  };

  const setSummaryError = (error) => {
    setSummaryModal(prev => ({ ...prev, isLoading: false, error }));
  };

  const closeSummaryModal = () => {
    setSummaryModal({ isOpen: false, isLoading: false, chatId: null, data: null, error: null });
  };

  return (
    <UIContext.Provider value={{
      sidebarOpen, toggleSidebar,
      searchQuery, setSearchQuery, searchFocus, setSearchFocus,
      summaryModal, openSummaryModal, setSummaryData, setSummaryError, closeSummaryModal,
      folderModalOpen, setFolderModalOpen
    }}>
      {children}
    </UIContext.Provider>
  );
};
