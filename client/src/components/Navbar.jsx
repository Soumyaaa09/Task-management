import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/tasks/create': 'New Task',
};

const Navbar = ({ title }) => {
  const location = useLocation();
  const pageTitle = title || pageTitles[location.pathname] || 'TaskFlow';

  return (
    <header style={{
      height: 60,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 28,
    }}>
      <h1 style={{
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        color: 'var(--text-primary)',
      }}>
        {pageTitle}
      </h1>
    </header>
  );
};

export default Navbar;
