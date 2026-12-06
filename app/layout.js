import './globals.css';

export const metadata = {
  title: 'Easy Rent',
  description: 'Your trusted rental marketplace',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main className="app-container">
          {children}
        </main>
      </body>
    </html>
  );
}
