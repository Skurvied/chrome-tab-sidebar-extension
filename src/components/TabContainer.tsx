import React from 'react';

interface TabContainerProps {
  sidebarOpen: boolean;
}

function TabContainer({ sidebarOpen }: TabContainerProps) {
  return (
    <div
      className="browser-content-wrapper"
      id="browserContentWrapper"
      style={{
        marginRight: sidebarOpen ? '390px' : '0',
        transition: 'margin-right 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        flexGrow: 1,
        position: 'relative'
      }}
    >
      <div className="browser-content">
        <h1 className="text-3xl font-bold mb-6">Web Content (React-TypeScript Version)</h1>
        <p className="mb-3">Tab Manager converted to React with TypeScript.</p>
        <div className="p-6 rounded-xl mt-8 info-box">
          <h2 className="text-xl font-semibold mb-3">Key Features:</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Full TypeScript support with proper type definitions</li>
            <li>React component architecture with hooks for state management</li>
            <li>Context API for global state management</li>
            <li>Drag and drop functionality maintained with React events</li>
            <li>CSS modules for component-specific styling</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default TabContainer;
