'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '../components/Navigation/Sidebar';
import Header from '../components/Navigation/Header';

export default function MainLayout({ children }) {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, [pathname]);

  const authPages = ['/login', '/signup', '/splash', '/'];
  const isAuthPage = authPages.includes(pathname);
  
  // Sidebar should only show if we are NOT on an auth page AND the user IS logged in
  const showSidebar = !isAuthPage && isClient && isLoggedIn;

  return (
    <div style={{ display: 'flex', width: '100%' }}>
      {showSidebar && <Sidebar />}
      <main style={{ 
        flex: 1, 
        marginLeft: showSidebar ? '280px' : '0',
        minHeight: '100vh',
        background: '#f8fafc',
        width: '100%',
        transition: 'margin-left 0.3s ease'
      }}>
        <div className="container" style={{ padding: '40px' }}>
          {children}
        </div>
      </main>

    </div>
  );
}




