import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import FrontendLayout from './Front/layout/FrontendLayout';

function App() {
  return (
    <RouterProvider router={router}>
      <FrontendLayout />
    </RouterProvider>
  );
}

export default App;
