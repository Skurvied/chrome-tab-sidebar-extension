import React from 'react';
import SpaceRail from './SpaceRail';
import SpaceContent from './SpaceContent';
import '../../styles/components/Sidebar.css';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  openManageSpacesModal: () => void;
}

function Sidebar({ isOpen, toggleSidebar, openManageSpacesModal }: SidebarProps) {
  return (
    <div
      id="sidedrawer-container"
      className={isOpen ? 'open' : ''}
      style={{
        display: 'flex',
        position: 'fixed',
        top: 0,
        right: isOpen ? '0' : '-390px',
        width: '390px',
        height: '100vh',
        transition: 'right 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 1000
      }}
    >
      <SpaceRail openManageSpacesModal={openManageSpacesModal} />
      <div
        id="sidedrawer-main"
        style={{
          width: '340px',
          height: '100%',
          backgroundColor: 'var(--bg-secondary)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <SpaceContent />
      </div>
    </div>
  );
}

export default Sidebar;
