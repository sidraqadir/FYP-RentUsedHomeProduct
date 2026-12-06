'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package } from 'lucide-react';
import styles from './splash.module.css';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    // 5 seconds timer as requested by the user
    const timer = setTimeout(() => {
      router.push('/signup');
    }, 5000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className={styles.splashContainer}>
      <div className={styles.splashContent}>
        <div className={styles.splashLogo}>
          <Package />
        </div>
        <h1 className={styles.splashTitle}>Easy Rent</h1>
        <p className={styles.splashSubtitle}>Rent anything, anytime</p>
      </div>
    </div>
  );
}
