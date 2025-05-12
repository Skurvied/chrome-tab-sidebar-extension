import React, { useState } from 'react';
import { TabsProvider } from '../contexts/TabsContext';
import TabContainer from './TabContainer';
import Sidebar from './Sidebar/Sidebar';
import ManageSpacesModal from './Modal/ManageSpacesModal';
import '../styles/global.css';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const openManageSpacesModal = () => {
    setModalOpen(true);
  };

  const closeManageSpacesModal = () => {
    setModalOpen(false);
  };

  return (
    <TabsProvider>
      <div className="app-container">
        <TabContainer sidebarOpen={sidebarOpen} />

        <button
          id="toggleSidedrawer-11"
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            top: '16px',
            right: sidebarOpen ? '406px' : '16px',
            zIndex: 1001,
            transition: 'right 0.35s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {sidebarOpen ? (
            <>
              <i className="fas fa-times"></i> Close
            </>
          ) : (
            <>
              <i className="fas fa-columns"></i> Spaces
            </>
          )}
        </button>

        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={toggleSidebar}
          openManageSpacesModal={openManageSpacesModal}
        />

        <ManageSpacesModal
          isOpen={modalOpen}
          onClose={closeManageSpacesModal}
        />
      </div>
    </TabsProvider>
  );
}

export default App;
