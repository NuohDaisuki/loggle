import Router from '@/routes/Router';
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <>
      <Router />
      <ToastContainer
        position='top-center'
        autoClose={1800}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={true}
        theme='light'
      />
    </>
  );
}

export default App;
