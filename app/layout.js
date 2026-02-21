export const metadata = {
  title: 'GitHub Dashboard - tigha66',
  description: 'GitHub commit dashboard for tigha66',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
