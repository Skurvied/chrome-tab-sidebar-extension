import React from 'react';
import { useTabs } from '../../contexts/TabsContext';

interface SpaceRailProps {
  openManageSpacesModal: () => void;
}

function SpaceRail({ openManageSpacesModal }: SpaceRailProps) {
  const { spacesData, activeSpaceId, setActiveSpaceId } = useTabs();

  return (
    <div
      className="space-rail"
      id="spaceRail"
      style={{
        width: '50px',
        height: '100%',
        backgroundColor: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '16px 0',
        gap: '12px',
        borderRight: '1px solid var(--border-color)'
      }}
    >
      {Object.values(spacesData).map(space => (
        <div
          key={space.id}
          className={`space-icon ${space.id === activeSpaceId ? 'active' : ''}`}
          title={space.name}
          onClick={() => setActiveSpaceId(space.id)}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease-in-out',
            position: 'relative'
          }}
        >
          <i className={`fas fa-${space.icon}`}></i>
        </div>
      ))}

      <div
        className="space-icon add-space-btn"
        title="Add New Space / Manage Spaces"
        onClick={openManageSpacesModal}
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: 'transparent',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          position: 'relative',
          marginTop: 'auto',
          border: '1px dashed var(--text-secondary)'
        }}
      >
        <i className="fas fa-plus"></i>
      </div>
    </div>
  );
}

export default SpaceRail;
