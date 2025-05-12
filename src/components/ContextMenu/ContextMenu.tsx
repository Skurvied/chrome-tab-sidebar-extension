import React, { useRef, useEffect } from 'react';
import { useContextMenu } from '../../hooks/useContextMenu';

interface ContextMenuProps {
  onRenameStart?: (id: string, type: string) => void;
}

function ContextMenu({ onRenameStart }: ContextMenuProps) {
  const {
    contextMenuVisible,
    contextMenuPosition,
    contextMenuActions,
    handleContextAction
  } = useContextMenu();

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contextMenuVisible && menuRef.current) {
      const { x, y } = contextMenuPosition;
      const { innerWidth, innerHeight } = window;
      const menuWidth = menuRef.current.offsetWidth;
      const menuHeight = menuRef.current.offsetHeight;

      // Adjust position if it would overflow the window
      const adjustedX = x + menuWidth > innerWidth ? innerWidth - menuWidth - 5 : x;
      const adjustedY = y + menuHeight > innerHeight ? innerHeight - menuHeight - 5 : y;

      menuRef.current.style.left = `${adjustedX}px`;
      menuRef.current.style.top = `${adjustedY}px`;
    }
  }, [contextMenuVisible, contextMenuPosition]);

  if (!contextMenuVisible) {
    return null;
  }

  return (
    <div
      id="contextMenu"
      ref={menuRef}
      className="context-menu"
      style={{ display: 'block', position: 'fixed', zIndex: 10000 }}
    >
      <ul>
        {contextMenuActions.map((action, index) => (
          <React.Fragment key={action.action}>
            <li
              data-action={action.action}
              onClick={() => handleContextAction(action.action, onRenameStart)}
            >
              <i className={`fas ${action.icon}`}></i>
              {action.label}
            </li>
            {action.divider && <hr />}
          </React.Fragment>
        ))}
      </ul>
    </div>
  );
}

export default ContextMenu;
