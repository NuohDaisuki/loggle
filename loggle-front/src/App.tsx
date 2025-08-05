import Router from '@/routes/Router';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
// App.tsx 또는 라우터 설정 파일에 추가

function App() {
  return (
    <>
      <Router />
      <ToastContainer
				position="top-center"
				autoClose={1800}
				hideProgressBar={false}
				newestOnTop={false}
				closeOnClick={true}
				theme="light"
			/>
    </>
  );
}

export default App;
