import "./styles.scss";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Index from "./pages/Index.jsx";
import Menu from "./pages/Menu.jsx";
import Customer from "./pages/Customer.jsx";
import Staff from "./pages/Staff.jsx";
import Chef from "./pages/Chef.jsx";
import Manager from "./pages/Manager.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";

function App(){
  return (
    <BrowserRouter>
      <Header/>
      <main>
        <Routes>
          <Route path="/" element={<Staff/>} />
          <Route path="/menu" element={<Home/>} />
          <Route path="/work" element={<Index/>} />
          <Route path="/customer" element={<Customer/>} />
          <Route path="/chef" element={<Chef/>} />
          <Route path="/manager" element={<Manager/>} />
          <Route path="/admin" element={<Admin/>} />
          <Route path="*" element={<NotFound/>} />
        </Routes>
      </main>
      <Footer/>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App/>);
