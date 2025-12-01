import React from 'react';
import VendorSidebar from './VendorSidebar';

const VendorLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      <VendorSidebar />
      <main className="flex-1 lg:ml-0 pb-16 lg:pb-0 lg:pl-0 min-h-screen">
        <div className="h-full w-full overflow-x-hidden">
          {children}
        </div>
      </main>
    </div>
  );
};

export default VendorLayout;